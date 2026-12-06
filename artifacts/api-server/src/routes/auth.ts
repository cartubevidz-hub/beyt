import { GetCurrentAuthUserResponse } from "@workspace/api-zod";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  clearSession,
  createSession,
  getSessionId,
  SESSION_COOKIE,
  SESSION_TTL,
  type SessionData,
} from "../lib/auth";

const router: IRouter = Router();
const configuredAdminEmail = process.env.BROKER_ADMIN_EMAIL?.trim().toLowerCase();
const configuredAdminPassword = process.env.BROKER_ADMIN_PASSWORD ?? "";
const passwordSalt = randomBytes(16);
const passwordHash = configuredAdminPassword.length >= 12 && configuredAdminPassword.length <= 1024
  ? scryptSync(configuredAdminPassword, passwordSalt, 64)
  : null;
const LOGIN_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function setSessionCookie(res: Response, sid: string) {
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

function getAttemptKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function cleanExpiredLoginAttempts(now: number) {
  if (loginAttempts.size < 1000) return;
  for (const [key, state] of loginAttempts) {
    if (state.resetAt <= now) loginAttempts.delete(key);
  }
}

function getActiveLoginAttempts(key: string, now: number) {
  const state = loginAttempts.get(key);
  if (!state || state.resetAt <= now) {
    loginAttempts.delete(key);
    return undefined;
  }
  return state;
}

function passwordMatches(candidate: string): boolean {
  if (!passwordHash) return false;
  const candidateHash = scryptSync(candidate, passwordSalt, passwordHash.length);
  return timingSafeEqual(candidateHash, passwordHash);
}

async function getOrCreateAdminUser() {
  if (!configuredAdminEmail) throw new Error("Broker admin email is not configured.");
  const [existing] = await db.select().from(usersTable)
    .where(eq(usersTable.email, configuredAdminEmail))
    .limit(1);
  if (existing) return existing;

  const [created] = await db.insert(usersTable)
    .values({ email: configuredAdminEmail, firstName: "Beyt", lastName: "Admin" })
    .onConflictDoNothing({ target: usersTable.email })
    .returning();
  if (created) return created;

  const [racedUser] = await db.select().from(usersTable)
    .where(eq(usersTable.email, configuredAdminEmail))
    .limit(1);
  if (!racedUser) throw new Error("The Beyt admin user could not be initialized.");
  return racedUser;
}

router.get("/auth/user", (req, res) => {
  res.json(GetCurrentAuthUserResponse.parse({ user: req.isAuthenticated() ? req.user : null }));
});

router.post("/auth/login", async (req, res) => {
  const password = (req.body as { password?: unknown } | undefined)?.password;
  if (typeof password !== "string" || password.length === 0 || password.length > 1024) {
    res.status(400).json({ error: "Enter the admin password." });
    return;
  }
  if (!configuredAdminEmail || !passwordHash) {
    req.log.error("Password admin sign-in is not configured or the password is too short");
    res.status(503).json({ error: "Admin sign-in is not configured. Ask the project owner to update its settings." });
    return;
  }

  const now = Date.now();
  const attemptKey = getAttemptKey(req);
  cleanExpiredLoginAttempts(now);
  const previousAttempts = getActiveLoginAttempts(attemptKey, now);
  if (previousAttempts && previousAttempts.count >= LOGIN_MAX_ATTEMPTS) {
    res.setHeader("Retry-After", Math.ceil((previousAttempts.resetAt - now) / 1000));
    res.status(429).json({ error: "Too many attempts. Wait a little and try again." });
    return;
  }
  if (!passwordMatches(password)) {
    const state = previousAttempts ?? { count: 0, resetAt: now + LOGIN_ATTEMPT_WINDOW_MS };
    state.count += 1;
    loginAttempts.set(attemptKey, state);
    if (state.count >= LOGIN_MAX_ATTEMPTS) {
      res.setHeader("Retry-After", Math.ceil((state.resetAt - now) / 1000));
      res.status(429).json({ error: "Too many attempts. Wait a little and try again." });
      return;
    }
    res.status(401).json({ error: "That password did not match." });
    return;
  }

  loginAttempts.delete(attemptKey);
  try {
    const user = await getOrCreateAdminUser();
    const session: SessionData = {
      authProvider: "password",
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
      },
    };
    const sid = await createSession(session);
    setSessionCookie(res, sid);
    res.json(GetCurrentAuthUserResponse.parse({ user: session.user }));
  } catch (error) {
    req.log.error({ err: error }, "Password admin sign-in failed");
    res.status(500).json({ error: "Admin sign-in failed. Please try again." });
  }
});

router.post("/auth/logout", async (req, res, next) => {
  try {
    await clearSession(res, getSessionId(req));
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
