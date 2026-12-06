import type { AuthUser } from "@workspace/api-zod";
import type { NextFunction, Request, Response } from "express";
import {
  clearSession,
  getSession,
  getSessionId,
} from "../lib/auth";

declare global {
  namespace Express {
    interface User extends AuthUser {}
    interface Request {
      isAuthenticated(): this is AuthedRequest;
      user?: User | undefined;
    }
    interface AuthedRequest {
      user: User;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  req.isAuthenticated = function (this: Request) {
    return this.user != null;
  } as Request["isAuthenticated"];

  const sid = getSessionId(req);
  if (!sid) { next(); return; }

  try {
    const session = await getSession(sid);
    // Replit OIDC sessions are deliberately rejected after the password-login reset.
    if (session?.authProvider !== "password" || !session.user?.id) {
      await clearSession(res, sid);
      next();
      return;
    }
    req.user = session.user;
    next();
  } catch (error) {
    req.log.error({ err: error }, "Failed to load the authentication session");
    next(error);
  }
}
