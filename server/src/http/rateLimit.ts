import type { NextFunction, Request, Response } from "express";

import type { Repository } from "../db/index.js";

interface Options {
  /** Distinguishes this limit from others in the shared table. */
  name: string;
  windowSeconds: number;
  max: number;
  message: string;
}

/**
 * Per-user fixed-window limit, counted in Postgres so it holds across every
 * instance of the API (Vercel runs many). Falls back to the client IP for
 * requests without a session.
 */
export function rateLimit(repo: Repository, { name, windowSeconds, max, message }: Options) {
  return async function limiter(req: Request, res: Response, next: NextFunction) {
    const who = req.userId ?? `ip:${req.ip ?? "unknown"}`;
    const { allowed, retryAfter } = await repo.consumeRateLimit(`${name}:${who}`, windowSeconds, max);
    if (allowed) return next();

    res.setHeader("Retry-After", String(retryAfter));
    return res.status(429).json({ error: message, code: "RATE_LIMITED", retryAfter });
  };
}
