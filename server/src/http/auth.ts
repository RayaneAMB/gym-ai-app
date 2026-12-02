import type { NextFunction, Request, Response } from "express";

import type { SessionUser } from "../auth/accounts.js";
import { log } from "../lib/logger.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by `requireAuth`. Always the id of a verified session's user. */
      userId?: string;
      userEmail?: string;
    }
  }
}

export type SessionReader = (req: Request) => Promise<SessionUser | null>;

/**
 * Rejects the request unless it carries a valid session (an HTTP-only
 * cookie), then pins `req.userId` to that session's user. Routes read
 * identity from `req.userId` only — never from the body or query string,
 * which the caller controls.
 */
export function requireAuth(readSession: SessionReader) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await readSession(req);
      if (!user) {
        return res.status(401).json({ error: "Session invalide ou expirée", code: "SESSION_EXPIRED" });
      }
      req.userId = user.userId;
      req.userEmail = user.email;
      return next();
    } catch (error) {
      log.error("Session check failed", error);
      return res.status(503).json({
        error: "Service d'authentification indisponible, réessayez dans un instant",
        code: "AUTH_UNAVAILABLE",
      });
    }
  };
}
