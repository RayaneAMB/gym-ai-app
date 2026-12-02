import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

import { buildServer } from "./bootstrap.js";
import { loadConfig } from "./config.js";
import { log } from "./lib/logger.js";

/*
 * Long-running server, for local development (`npm run dev:api`). In
 * production the same app runs as a Vercel function: see src/vercel.ts.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ quiet: true });
// Also load server/.env when the process is started from the repo root.
dotenv.config({ path: path.resolve(here, "../.env"), quiet: true });

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

const { app, ai, mailer, close } = buildServer(config);

const server = app.listen(config.PORT, "0.0.0.0", () => {
  log.info(`API listening on port ${config.PORT}`, {
    env: config.NODE_ENV,
    ai: ai.demo ? "demo (no AI_API_KEY)" : ai.models,
    mailer: mailer.name,
    emailLimits: `${config.EMAIL_DAILY_LIMIT}/jour, ${config.EMAIL_IP_DAILY_LIMIT}/IP/jour`,
  });
});

// Generations can take a while; don't let Node's defaults cut them short.
server.requestTimeout = 0;
server.headersTimeout = 65_000;
server.keepAliveTimeout = 61_000;

/** Let in-flight requests finish, then release the database pool. */
function shutdown(signal: string) {
  log.info(`${signal} received, shutting down`);
  server.close(() => {
    void close().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 15_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
