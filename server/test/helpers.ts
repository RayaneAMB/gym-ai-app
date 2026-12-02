import { vi } from "vitest";

import type { AccountService } from "../src/auth/accounts.js";
import type { AuthRouteDeps } from "../src/http/authRoutes.js";
import type { QuotaScope, Repository, StoredPlan } from "../src/db/index.js";
import type { TrainingProfile } from "../src/domain/profile.js";
import type { Mail, Mailer } from "../src/mail/index.js";

/** In-memory stand-in for Postgres, keyed by user like the real tables. */
export function memoryRepo(): Repository {
  const quotas = new Map<string, number>();
  const profiles = new Map<string, TrainingProfile>();
  const plans: (StoredPlan & { user_id: string })[] = [];
  return {
    getProfile: async (id) => profiles.get(id) ?? null,
    saveProfile: async (id, p) => (profiles.set(id, p), p),
    latestPlan: async (id) =>
      plans.filter((p) => p.user_id === id).sort((a, b) => b.version - a.version)[0] ?? null,
    planHistory: async (id) =>
      plans
        .filter((p) => p.user_id === id)
        .map(({ id: planId, version, created_at }) => ({ id: planId, version, created_at })),
    createPlan: async (id, plan, model) => {
      const version = plans.filter((p) => p.user_id === id).length + 1;
      const row = {
        user_id: id,
        id: `plan-${id}-${version}`,
        version,
        created_at: new Date().toISOString(),
        plan,
        model,
      };
      plans.push(row);
      return row;
    },
    exportData: async (id) => ({
      profile: profiles.get(id) ?? null,
      plans: plans.filter((p) => p.user_id === id),
    }),
    consumeQuota: async (scope: QuotaScope, key: string, limit: number) => {
      const k = `${scope}:${key}`;
      const count = quotas.get(k) ?? 0;
      if (count >= limit) return false;
      quotas.set(k, count + 1);
      return true;
    },
    consumeRateLimit: async (key: string, _windowSeconds: number, max: number) => {
      const k = `rl:${key}`;
      const count = quotas.get(k) ?? 0;
      if (count >= max) return { allowed: false, retryAfter: 30 };
      quotas.set(k, count + 1);
      return { allowed: true, retryAfter: 0 };
    },
    releaseQuota: async (scope: QuotaScope, key: string) => {
      const k = `${scope}:${key}`;
      quotas.set(k, Math.max(0, (quotas.get(k) ?? 0) - 1));
    },
    ping: async () => {},
    close: async () => {},
  };
}


/**
 * Fake account service: "taken@example.test" is a confirmed account,
 * "pending@example.test" an unconfirmed one. Like Better Auth, it sends its
 * e-mails through the mailer it is given, so mailer failures propagate.
 * Sessions: the token in "Authorization: Bearer <user id>" is the user id.
 */
export function fakeAccounts(mailer: Mailer, sessions: string[] = []) {
  const confirmed = new Set(["taken@example.test"]);
  const pending = new Set(["pending@example.test"]);
  const mail = (to: string, subject: string): Mail => ({ to, subject, html: `<a href="https://app.test/link">link</a>`, text: "link" });

  const accounts: AccountService = {
    readSession: async (headers) => {
      const token = String(headers.authorization ?? "").replace(/^Bearer /, "");
      return sessions.includes(token) ? { userId: token, email: `${token}@example.test` } : null;
    },
    signUp: vi.fn<AccountService["signUp"]>(async ({ email, password }) => {
      if (password.length < 8) return { outcome: "weak_password" };
      if (confirmed.has(email)) return { outcome: "exists" };
      await mailer.send(mail(email, "confirm"));
      return { outcome: pending.has(email) ? "resent" : "created", sent: true };
    }),
    requestPasswordReset: vi.fn<AccountService["requestPasswordReset"]>(async ({ email }) => {
      if (!confirmed.has(email)) return { sent: false };
      await mailer.send(mail(email, "reset"));
      return { sent: true };
    }),
    deleteUser: vi.fn<AccountService["deleteUser"]>(async () => {}),
  };
  return accounts;
}

/** E-mail route dependencies with a recording mailer. */
export function fakeEmails(overrides: Partial<AuthRouteDeps> = {}) {
  const sent: Mail[] = [];
  const mailer: Mailer = overrides.mailer ?? { name: "fake", send: async (m) => void sent.push(m) };
  const deps: Omit<AuthRouteDeps, "repo" | "accounts"> = {
    mailer,
    dailyEmailLimit: 300,
    ipDailyLimit: 8,
    ipHashSecret: "test-secret",
    appUrl: "https://gymai.example",
    ...overrides,
  };
  return { deps, sent, mailer };
}
