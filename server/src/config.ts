import { z } from "zod";

/**
 * Every setting the API reads, validated once at startup. A missing or
 * malformed value stops the process with a message naming the variable,
 * instead of surfacing later as a confusing runtime failure.
 */

const list = (fallback: string) =>
  z
    .string()
    .optional()
    .transform((v) =>
      (v?.trim() || fallback)
        .split(",")
        .map((item) => item.trim().replace(/\/+$/, ""))
        .filter(Boolean),
    );

const url = z
  .string({ error: "obligatoire" })
  .trim()
  .url("doit être une URL valide")
  .transform((v) => v.replace(/\/+$/, ""));

const optionalText = z
  .string()
  .optional()
  .transform((v) => v?.trim() || undefined);

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),

  /**
   * Postgres connection string. On Vercel, use Neon's *pooled* connection
   * string (host contains "-pooler"): every function instance opens its own small pool.
   */
  DATABASE_URL: z.string({ error: "obligatoire" }).trim().min(1, "obligatoire"),
  /** Connections per instance. Keep it small on Vercel (many short-lived instances). */
  DB_POOL_MAX: z.coerce.number().int().positive().default(process.env.VERCEL ? 3 : 10),

  /**
   * Signs session cookies and tokens. At least 32 random characters, e.g.
   * `openssl rand -base64 32`. Changing it signs everyone out.
   */
  BETTER_AUTH_SECRET: z.string({ error: "obligatoire" }).trim().min(32, "au moins 32 caractères"),

  /** Public URL of the site: links in e-mails point there, and session cookies belong to it. */
  APP_URL: url.default("http://localhost:5180"),

  /** Brevo API key (transactional e-mails). Without it, see MAILPIT_URL. */
  BREVO_API_KEY: optionalText,
  /** Local Mailpit inbox (`npm run db:start`), used in development when there is no Brevo key. */
  MAILPIT_URL: optionalText,
  MAIL_FROM_EMAIL: z.string().trim().email().default("noreply@gymai.local"),
  MAIL_FROM_NAME: z.string().trim().default("GymAI"),
  /** E-mails sent per day across the whole site (Brevo's free plan: 300). */
  EMAIL_DAILY_LIMIT: z.coerce.number().int().positive().default(300),
  /** E-mail requests per IP address per day. */
  EMAIL_IP_DAILY_LIMIT: z.coerce.number().int().positive().default(8),
  /** Key for hashing IP addresses before they are counted. Defaults to one derived from BETTER_AUTH_SECRET. */
  IP_HASH_SECRET: optionalText,

  /** Without a key the API streams a sample plan, so the app works fully offline. */
  AI_API_KEY: optionalText,
  /** Any OpenAI-compatible endpoint. Defaults to Google Gemini. */
  AI_BASE_URL: url.default("https://generativelanguage.googleapis.com/v1beta/openai"),
  /** Tried in order: when one is unavailable, the next one takes over. */
  AI_MODELS: list("gemini-3.5-flash-lite,gemini-flash-lite-latest"),
  /** Abort a model that has sent nothing for this long. */
  AI_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(20_000),
  /** Hard cap for a whole generation, every fallback included. */
  AI_TOTAL_TIMEOUT_MS: z.coerce.number().int().positive().default(120_000),

  ALLOWED_ORIGINS: list("http://localhost:5180,http://127.0.0.1:5180"),
});

export type Config = z.infer<typeof schema> & { aiMock: boolean; isProduction: boolean };

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")} : ${i.message}`);
    throw new Error(
      `Configuration invalide :\n${lines.join("\n")}\n` +
        "Copiez server/.env.example vers server/.env et complétez-le.",
    );
  }

  const config = parsed.data;
  const isProduction = config.NODE_ENV === "production";

  // On Vercel the site and the API share a domain. Its URLs are known from
  // the platform, so they never need to be typed in by hand.
  const vercelOrigins = [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_BRANCH_URL, env.VERCEL_URL]
    .filter((host): host is string => Boolean(host))
    .map((host) => `https://${host}`);
  config.ALLOWED_ORIGINS = [...new Set([...config.ALLOWED_ORIGINS, ...vercelOrigins])];
  if (!env.APP_URL && env.VERCEL_PROJECT_PRODUCTION_URL) {
    config.APP_URL = `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (isProduction && !config.BREVO_API_KEY) {
    throw new Error("Configuration invalide : BREVO_API_KEY est obligatoire en production.");
  }

  if (isProduction && !config.AI_API_KEY) {
    // Demo plans are fine on a laptop, never for real users.
    throw new Error("Configuration invalide : AI_API_KEY est obligatoire en production.");
  }

  return { ...config, aiMock: !config.AI_API_KEY, isProduction };
}
