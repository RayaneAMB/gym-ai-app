import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import postgres from "postgres";

/**
 * Applies server/migrations/*.sql in name order, each once, each in its own
 * transaction. Run with `npm run db:migrate`; Vercel runs it on every deploy.
 *
 * Prefers DATABASE_URL_UNPOOLED (set by Neon's Vercel integration): schema
 * changes should not go through the transaction pooler.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, "../../.env"), quiet: true });

/**
 * Schema changes need a direct connection: through a transaction pooler
 * (PgBouncer), the migration lock below could stay held on a shared server
 * connection and block every later deploy. Neon's pooled hosts contain
 * "-pooler"; the direct host is the same without it.
 */
function directUrl(raw: string) {
  const parsed = new URL(raw);
  parsed.hostname = parsed.hostname.replace("-pooler.", ".");
  return parsed.toString();
}

const configured = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const url = configured ? directUrl(configured) : undefined;
if (!url) {
  console.error("DATABASE_URL manquante : impossible d'appliquer les migrations.");
  process.exit(1);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });
const dir = path.resolve(here, "../../migrations");

try {
  await sql`create table if not exists schema_migrations (
    name text primary key,
    applied_at timestamptz not null default now()
  )`;
  // One deploy at a time: concurrent builds wait instead of racing.
  await sql`select pg_advisory_lock(727274)`;

  const applied = new Set((await sql<{ name: string }[]>`select name from schema_migrations`).map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

  let count = 0;
  for (const file of files) {
    if (applied.has(file)) continue;
    const body = await readFile(path.join(dir, file), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into schema_migrations (name) values (${file})`;
    });
    console.log(`appliquée : ${file}`);
    count++;
  }
  console.log(count ? `${count} migration(s) appliquée(s).` : "Base à jour.");
} catch (error) {
  console.error("Échec de la migration :", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql`select pg_advisory_unlock(727274)`.catch(() => {});
  await sql.end({ timeout: 5 });
}
