import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";

import type { IncomingMessage, ServerResponse } from "node:http";

import type { AccountService } from "./auth/accounts.js";
import type { AiService } from "./ai/index.js";
import type { Repository } from "./db/index.js";
import { requireAuth } from "./http/auth.js";
import { requestHost } from "./http/origin.js";
import { authRoutes, type AuthRouteDeps } from "./http/authRoutes.js";
import { accountRoutes, planRoutes, profileRoutes } from "./http/routes.js";
import { log } from "./lib/logger.js";

export interface AppDeps {
  allowedOrigins: string[];
  isProduction: boolean;
  repo: Repository;
  ai: AiService;
  accounts: AccountService;
  /** Better Auth's own endpoints (sign-in, sign-out, session, verify-email…). */
  authHandler: (req: IncomingMessage, res: ServerResponse) => Promise<void>;
  /** Sign-up and password-reset e-mails, and their daily quotas. */
  emails: Omit<AuthRouteDeps, "repo" | "accounts">;
}

/** Distinguishes a rejected origin from a genuine server fault. */
class CorsError extends Error {
  constructor() {
    super("Origine non autorisée");
    this.name = "CorsError";
  }
}

/** Vite picks a free port when the default is taken, so dev can't pin one. */
function isLocalhost(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  } catch {
    return false;
  }
}

/** True when the Origin header names the host the request was sent to. */
function isSameHost(origin: string, host: string | undefined): boolean {
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Built from injected dependencies so tests can run it with fakes. */
export function createApp(deps: AppDeps) {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
      "Cross-Origin-Resource-Policy": "same-site",
    });
    next();
  });

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const allowed =
        // Same-origin requests and server-to-server calls carry no Origin.
        !origin ||
        deps.allowedOrigins.includes(origin.replace(/\/+$/, "")) ||
        // The site and the API share a domain on Vercel, whichever of the
        // project's domains is used: a page on that domain is always allowed.
        isSameHost(origin, requestHost(req.headers)) ||
        (!deps.isProduction && isLocalhost(origin));
      if (!allowed) {
        log.warn("Blocked a cross-origin request", { origin });
        return callback(new CorsError());
      }
      // Session cookies travel with requests from the allowed origins.
      callback(null, { origin: true, credentials: true, maxAge: 600 });
    }),
  );
  // /api/health is the same check, reachable through the Vercel /api route.
  app.get(["/health", "/api/health"], async (_req, res) => {
    try {
      await deps.repo.ping();
      res.json({ status: "ok", database: "ok", ai: deps.ai.demo ? "demo" : "live" });
    } catch {
      res.status(503).json({ status: "degraded", database: "unreachable" });
    }
  });

  // Public: the only routes that send e-mails, under per-IP and daily quotas.
  app.use("/api/auth", authRoutes({ ...deps.emails, repo: deps.repo, accounts: deps.accounts }));
  // Everything else under /api/auth is Better Auth. It reads the raw body, so
  // it is mounted before the JSON parser.
  app.all("/api/auth/*splat", (req, res, next) => {
    deps.authHandler(req, res).catch(next);
  });

  app.use(express.json({ limit: "50kb" }));

  // Every route below requires a verified session.
  const auth = requireAuth((req) => deps.accounts.readSession(req.headers));
  app.use("/api/profile", auth, profileRoutes(deps));
  app.use("/api/plan", auth, planRoutes(deps));
  app.use("/api/account", auth, accountRoutes(deps));

  app.use((_req, res) => {
    res.status(404).json({ error: "Route inconnue", code: "NOT_FOUND" });
  });

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof CorsError) {
      return res.status(403).json({ error: error.message, code: "ORIGIN_NOT_ALLOWED" });
    }
    if ((error as { type?: string }).type === "entity.parse.failed") {
      return res.status(400).json({ error: "Corps de requête JSON invalide", code: "INVALID_JSON" });
    }

    log.error("Unhandled error", error);
    if (res.headersSent) return res.end();
    return res.status(500).json({
      error: "Erreur interne du serveur",
      code: "INTERNAL",
      // Internal messages can leak schema details: development only.
      ...(deps.isProduction ? {} : { details: error.message }),
    });
  });

  return app;
}
