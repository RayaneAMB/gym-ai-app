import type { IncomingHttpHeaders } from "node:http";

import { APIError } from "better-auth/api";
import { fromNodeHeaders } from "better-auth/node";
import type { Pool } from "pg";

import type { Locale } from "../domain/locale.js";
import { withEmailContext, type Auth } from "./betterAuth.js";

export interface SessionUser {
  userId: string;
  email?: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  name?: string;
  locale: Locale;
  termsVersion: string;
  /** Where the confirmation link lands once verified (a path on the site). */
  callbackURL: string;
  headers: IncomingHttpHeaders;
}

export type SignUpResult =
  | { outcome: "created"; sent: boolean }
  /** Unconfirmed address signing up again: a fresh confirmation link went out. */
  | { outcome: "resent"; sent: boolean }
  /** Confirmed account already exists: the caller sends a "you already have one" e-mail. */
  | { outcome: "exists" }
  | { outcome: "weak_password" };

/** Everything the HTTP layer needs from the account system. Faked in tests. */
export interface AccountService {
  readSession(headers: IncomingHttpHeaders): Promise<SessionUser | null>;
  signUp(input: SignUpInput): Promise<SignUpResult>;
  /** Reports whether an e-mail went out (unknown addresses get none). */
  requestPasswordReset(input: { email: string; locale: Locale; redirectTo: string; headers: IncomingHttpHeaders }): Promise<{ sent: boolean }>;
  /** Deletes the user; foreign keys cascade to sessions, profile and plans. */
  deleteUser(userId: string): Promise<void>;
}

function errorCode(error: unknown): string | undefined {
  if (!(error instanceof APIError)) return undefined;
  const body = error.body as { code?: string } | undefined;
  return body?.code;
}

export function createAccountService(auth: Auth, pool: Pool): AccountService {
  return {
    async readSession(headers) {
      // Always against the database: a session revoked by a password reset,
      // a sign-out elsewhere or an account deletion must stop working at once,
      // not when the signed cookie cache expires.
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(headers),
        query: { disableCookieCache: true },
      });
      if (!session) return null;
      return { userId: session.user.id, email: session.user.email };
    },

    async signUp({ email, password, name, locale, termsVersion, callbackURL, headers }) {
      // Better Auth answers a duplicate sign-up with a silent generic success
      // (anti-enumeration). We look first, so a returning user still gets a
      // useful e-mail: a fresh link, or "you already have an account".
      const { rows } = await pool.query<{ emailVerified: boolean }>(
        `select "emailVerified" from "user" where lower(email) = lower($1)`,
        [email],
      );
      if (rows[0]?.emailVerified) return { outcome: "exists" };
      if (rows[0]) {
        const { sent } = await withEmailContext(locale, () =>
          auth.api.sendVerificationEmail({ body: { email, callbackURL }, headers: fromNodeHeaders(headers) }),
        );
        return { outcome: "resent", sent };
      }

      try {
        const { sent } = await withEmailContext(locale, () =>
          auth.api.signUpEmail({
            body: {
              email,
              password,
              name: name ?? "",
              callbackURL,
              termsAcceptedAt: new Date(),
              termsVersion,
              locale,
            },
            headers: fromNodeHeaders(headers),
          }),
        );
        return { outcome: "created", sent };
      } catch (error) {
        const code = errorCode(error);
        if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") return { outcome: "weak_password" };
        throw error;
      }
    },

    async requestPasswordReset({ email, locale, redirectTo, headers }) {
      const { sent } = await withEmailContext(locale, () =>
        auth.api.requestPasswordReset({ body: { email, redirectTo }, headers: fromNodeHeaders(headers) }),
      );
      return { sent };
    },

    async deleteUser(userId) {
      await pool.query(`delete from "user" where id = $1`, [userId]);
    },
  };
}
