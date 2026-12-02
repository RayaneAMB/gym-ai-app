import { createHmac } from "node:crypto";
import express, { Router, type Request, type Response } from "express";
import { z } from "zod";

import type { AccountService } from "../auth/accounts.js";
import type { Repository } from "../db/index.js";
import { localeSchema } from "../domain/locale.js";
import { log } from "../lib/logger.js";
import type { Mailer } from "../mail/index.js";
import { alreadyRegisteredEmail } from "../mail/templates.js";

export interface AuthRouteDeps {
  repo: Repository;
  accounts: AccountService;
  mailer: Mailer;
  /** Site-wide e-mails per day (the e-mail provider's quota). */
  dailyEmailLimit: number;
  /** E-mail requests per IP address per day. */
  ipDailyLimit: number;
  ipHashSecret: string;
  appUrl: string;
}

const email = z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254);

const signUpSchema = z.object({
  email,
  password: z.string().min(8, "Au moins 8 caractères").max(72, "72 caractères maximum"),
  name: z.string().trim().max(60).optional(),
  acceptedTerms: z.literal(true, { error: "Acceptez les conditions pour créer votre compte" }),
  termsVersion: z.string().trim().max(20),
  locale: localeSchema,
});

const recoverSchema = z.object({ email, locale: localeSchema });

const LIMIT_REACHED = {
  ip: {
    error: "Vous avez atteint la limite d'e-mails pour aujourd'hui depuis cette connexion. Réessayez demain.",
    code: "IP_EMAIL_LIMIT",
  },
  global: {
    error:
      "Le service a atteint sa limite d'e-mails pour aujourd'hui. Réessayez demain, le compteur repart à zéro à minuit.",
    code: "DAILY_EMAIL_LIMIT",
  },
};

/** Seconds until midnight in Paris, for the Retry-After header. */
function secondsUntilParisMidnight(now = new Date()) {
  const paris = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const midnight = new Date(paris);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(60, Math.round((midnight.getTime() - paris.getTime()) / 1000));
}

/**
 * The only public routes that send e-mails. Better Auth's own e-mail
 * endpoints are disabled over HTTP (src/auth/betterAuth.ts), so every
 * e-mail goes through these per-IP and daily limits.
 */
export function authRoutes(deps: AuthRouteDeps) {
  const router = Router();
  const { repo, accounts, mailer } = deps;
  // Parsed here only: Better Auth's handler, mounted after, reads raw bodies.
  router.use(express.json({ limit: "10kb" }));

  const hashIp = (ip: string) => createHmac("sha256", deps.ipHashSecret).update(ip).digest("hex").slice(0, 32);

  function limited(res: Response, which: "ip" | "global") {
    res.setHeader("Retry-After", String(secondsUntilParisMidnight()));
    return res.status(429).json(LIMIT_REACHED[which]);
  }

  /**
   * Charges the per-IP counter for the request, then reserves one site-wide
   * e-mail. Returns a refund for when no e-mail ends up being sent.
   */
  async function reserve(req: Request, res: Response) {
    if (!(await repo.consumeQuota("ip", hashIp(req.ip ?? "unknown"), deps.ipDailyLimit))) {
      log.warn("Per-IP e-mail limit reached");
      limited(res, "ip");
      return null;
    }
    if (!(await repo.consumeQuota("global", "all", deps.dailyEmailLimit))) {
      log.warn("Daily e-mail quota reached", { limit: deps.dailyEmailLimit });
      limited(res, "global");
      return null;
    }
    return () => repo.releaseQuota("global", "all");
  }

  function emailFailed(res: Response, error: unknown) {
    log.error("E-mail delivery failed", error);
    return res.status(502).json({
      error: "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques minutes.",
      code: "EMAIL_FAILED",
    });
  }

  /**
   * Creates the account (unconfirmed) and e-mails the confirmation link.
   * Signing up again with an unconfirmed address sends a fresh link; an
   * address that already has an account gets a "you already have one"
   * e-mail, so the response never reveals who is registered.
   */
  router.post("/sign-up", async (req, res) => {
    const parsed = signUpSchema.safeParse(req.body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return res.status(400).json({ error: issue.message, code: "INVALID_INPUT", field: issue.path.join(".") });
    }
    const { email: address, password, name, termsVersion, locale } = parsed.data;

    const refund = await reserve(req, res);
    if (!refund) return;

    try {
      const result = await accounts.signUp({
        email: address,
        password,
        name,
        locale,
        termsVersion,
        callbackURL: "/onboarding",
        headers: req.headers,
      });

      if (result.outcome === "weak_password") {
        await refund();
        return res.status(400).json({ error: "Mot de passe trop faible.", code: "WEAK_PASSWORD", field: "password" });
      }
      if (result.outcome === "exists") {
        await mailer.send(alreadyRegisteredEmail(address, `${deps.appUrl}/auth/sign-in`, locale));
      } else if (!result.sent) {
        await refund();
      }
      return res.status(202).json({ status: "sent" });
    } catch (error) {
      await refund();
      return emailFailed(res, error);
    }
  });

  /** E-mails a reset link. Unknown addresses get the same answer, and no e-mail. */
  router.post("/recover", async (req, res) => {
    const parsed = recoverSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message, code: "INVALID_INPUT", field: "email" });
    }

    const refund = await reserve(req, res);
    if (!refund) return;

    try {
      const { sent } = await accounts.requestPasswordReset({
        email: parsed.data.email,
        locale: parsed.data.locale,
        redirectTo: "/auth/reset-password",
        headers: req.headers,
      });
      if (!sent) await refund();
      return res.status(202).json({ status: "sent" });
    } catch (error) {
      await refund();
      return emailFailed(res, error);
    }
  });

  return router;
}
