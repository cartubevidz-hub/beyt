import type { NextFunction, Request, Response } from "express";

export function requireBroker(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Sign in to manage listings." });
    return;
  }

  const configuredEmail = process.env.BROKER_ADMIN_EMAIL?.trim().toLowerCase();
  if (!configuredEmail) {
    req.log.error("BROKER_ADMIN_EMAIL is not configured");
    res.status(503).json({ error: "Broker access is not configured." });
    return;
  }

  if (req.user.email?.trim().toLowerCase() !== configuredEmail) {
    res.status(403).json({ error: "This account cannot manage listings." });
    return;
  }

  next();
}
