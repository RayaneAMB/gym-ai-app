import { AsyncLocalStorage } from "node:async_hooks";

import { betterAuth } from "better-auth";
import type { Pool } from "pg";

import type { Locale } from "../domain/locale.js";
import type { Mailer } from "../mail/index.js";
import { confirmEmail, resetPasswordEmail } from "../mail/templates.js";
import { requestOrigin } from "../http/origin.js";

/**
 * What an e-mail-sending request carries down into Better Auth's callbacks:
 * the user's language, and whether an e-mail actually left (so the daily
 * quota is only charged for real sends).
 */
interface EmailContext {
  locale: Locale;
  sent: boolean;
}

export const emailContext = new AsyncLocalStorage<EmailContext>();

/**
 * Runs `fn` with an e-mail context. Better Auth's send callbacks read it to
 * pick the language and to report that an e-mail went out.
 */
export async function withEmailContext<T>(locale: Locale, fn: () => Promise<T>) {
  const context: EmailContext = { locale, sent: false };
  const result = await emailContext.run(context, fn);
  return { result, sent: context.sent };
}

export interface AuthOptions {
  pool: Pool;
  secret: string;
  /** Public URL of the site: links in e-mails point here. */
  baseURL: string;
  trustedOrigins: string[];
  mailer: Mailer;
}

/**
 * Accounts, sessions and e-mail verification, stored in our own Postgres
 * (Neon in production). Sessions are HTTP-only cookies: the site and the API
 * share a domain, so the browser sends them automatically.
 *
 * The endpoints that send e-mails are disabled over HTTP: sign-up and password
 * reset go through our own routes (src/http/authRoutes.ts), which apply the
 * daily and per-IP e-mail limits before calling Better Auth from the server.
 */
export function createAuth({ pool, secret, baseURL, trustedOrigins, mailer }: AuthOptions) {
  async function send(mail: Parameters<Mailer["send"]>[0]) {
    await mailer.send(mail);
    const context = emailContext.getStore();
    if (context) context.sent = true;
  }
  const locale = () => emailContext.getStore()?.locale ?? "fr";

  return betterAuth({
    appName: "GymAI",
    database: pool,
    secret,
    baseURL,
    basePath: "/api/auth",
    // The configured origins, plus the domain the request was sent to: on
    // Vercel the site and the API share it, whichever project domain is used.
    trustedOrigins: (request) => {
      const own = request ? requestOrigin(request.headers) : undefined;
      return own ? [...trustedOrigins, own] : trustedOrigins;
    },
    telemetry: { enabled: false },

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 72,
      // A reset signs out every other device: the old password may be leaked.
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 60 * 60,
      sendResetPassword: async ({ user, url }) => {
        await send(resetPasswordEmail(user.email, url, locale()));
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: false,
      autoSignInAfterVerification: true,
      expiresIn: 24 * 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        await send(confirmEmail(user.email, url, locale(), user.name || undefined));
      },
    },

    user: {
      additionalFields: {
        termsAcceptedAt: { type: "date", required: false, input: true },
        termsVersion: { type: "string", required: false, input: true },
        locale: { type: "string", required: false, input: true },
      },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      // A short signed cookie cache spares a database read on most requests.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },

    // Brute-force protection for sign-in, shared by every function instance.
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
        "/reset-password": { window: 60, max: 10 },
      },
    },

    advanced: {
      ipAddress: { ipAddressHeaders: ["x-forwarded-for", "x-real-ip"] },
    },

    disabledPaths: [
      "/sign-up/email",
      "/request-password-reset",
      "/send-verification-email",
      "/change-email",
      "/delete-user",
      "/sign-in/social",
      "/link-social",
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
