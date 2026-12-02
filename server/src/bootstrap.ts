import { createHash } from "node:crypto";

import { toNodeHandler } from "better-auth/node";
import pg from "pg";

import { createAccountService } from "./auth/accounts.js";
import { createAuth } from "./auth/betterAuth.js";
import { createAiService } from "./ai/index.js";
import { createApp } from "./app.js";
import type { Config } from "./config.js";
import { createRepository } from "./db/index.js";
import { createMailer } from "./mail/index.js";

/**
 * Wires every dependency into the Express app. Shared by the long-running
 * server (src/index.ts, local development) and the Vercel function
 * (src/vercel.ts), so both behave identically.
 */
export function buildServer(config: Config) {
  const repo = createRepository(config.DATABASE_URL, { max: config.DB_POOL_MAX });
  // Better Auth uses node-postgres; the app's own queries use `postgres`.
  const pool = new pg.Pool({ connectionString: config.DATABASE_URL, max: config.DB_POOL_MAX });
  const ai = createAiService(config);
  const mailer = createMailer(config);
  const auth = createAuth({
    pool,
    secret: config.BETTER_AUTH_SECRET,
    baseURL: config.APP_URL,
    trustedOrigins: config.ALLOWED_ORIGINS,
    mailer,
  });

  const app = createApp({
    allowedOrigins: config.ALLOWED_ORIGINS,
    isProduction: config.isProduction,
    repo,
    ai,
    accounts: createAccountService(auth, pool),
    authHandler: toNodeHandler(auth),
    emails: {
      mailer,
      dailyEmailLimit: config.EMAIL_DAILY_LIMIT,
      ipDailyLimit: config.EMAIL_IP_DAILY_LIMIT,
      ipHashSecret:
        config.IP_HASH_SECRET ?? createHash("sha256").update(`ip:${config.BETTER_AUTH_SECRET}`).digest("hex"),
      appUrl: config.APP_URL,
    },
  });

  const close = async () => {
    await Promise.all([repo.close(), pool.end()]);
  };

  return { app, repo, ai, mailer, close };
}
