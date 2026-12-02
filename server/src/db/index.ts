import postgres from "postgres";

import type { TrainingPlanContent } from "../domain/plan.js";
import type { TrainingProfile } from "../domain/profile.js";

export interface StoredPlan {
  id: string;
  version: number;
  created_at: string;
  plan: unknown;
  model: string | null;
}

export type QuotaScope = "global" | "ip";

export interface PlanRevision {
  id: string;
  version: number;
  created_at: string;
}

/** Everything the routes need from storage. Swapped for an in-memory fake in tests. */
export interface Repository {
  getProfile(userId: string): Promise<TrainingProfile | null>;
  saveProfile(userId: string, profile: TrainingProfile): Promise<TrainingProfile>;
  latestPlan(userId: string): Promise<StoredPlan | null>;
  planHistory(userId: string, limit?: number): Promise<PlanRevision[]>;
  createPlan(userId: string, plan: TrainingPlanContent, model: string): Promise<StoredPlan>;
  /** Everything stored about the athlete, for the GDPR right of access and portability. */
  exportData(userId: string): Promise<{ profile: unknown; plans: unknown[] }>;
  /**
   * Adds one to today's counter for (scope, key) unless it already reached
   * `limit`. Atomic: concurrent requests can never push it past the limit.
   */
  consumeQuota(scope: QuotaScope, key: string, limit: number): Promise<boolean>;
  /** Fixed-window counter: one more hit for `key` in the current window, unless `max` is reached. */
  consumeRateLimit(
    key: string,
    windowSeconds: number,
    max: number,
  ): Promise<{ allowed: boolean; retryAfter: number }>;
  /** Gives one back, when the e-mail it paid for was not sent after all. */
  releaseQuota(scope: QuotaScope, key: string): Promise<void>;
  ping(): Promise<void>;
  close(): Promise<void>;
}

interface ProfileRow {
  goal: TrainingProfile["goal"];
  experience: TrainingProfile["experience"];
  // The table's CHECK constraints guarantee these narrow values.
  days_per_week: TrainingProfile["daysPerWeek"];
  session_length: TrainingProfile["sessionLength"];
  equipment: TrainingProfile["equipment"];
  split: TrainingProfile["split"];
  injuries: string | null;
  health_consent_at: Date | null;
}

function toProfile(row: ProfileRow): TrainingProfile {
  return {
    goal: row.goal,
    experience: row.experience,
    daysPerWeek: row.days_per_week,
    sessionLength: row.session_length,
    equipment: row.equipment,
    split: row.split,
    injuries: row.injuries,
    healthConsent: row.health_consent_at !== null,
  };
}

const UNIQUE_VIOLATION = "23505";

export function createRepository(databaseUrl: string, { max = 10 } = {}): Repository {
  const sql = postgres(databaseUrl, {
    // Transaction poolers (Neon's PgBouncer) don't support named prepared statements.
    prepare: false,
    max,
    idle_timeout: 30,
    connect_timeout: 10,
    onnotice: () => {},
    transform: { undefined: null },
  });

  return {
    async getProfile(userId) {
      const [row] = await sql<ProfileRow[]>`
        select goal, experience, days_per_week, session_length, equipment, split, injuries,
               health_consent_at
        from public.profiles where user_id = ${userId}`;
      return row ? toProfile(row) : null;
    },

    async saveProfile(userId, p) {
      const [row] = await sql<ProfileRow[]>`
        insert into public.profiles
          (user_id, goal, experience, days_per_week, session_length, equipment, split, injuries,
           health_consent_at)
        values
          (${userId}, ${p.goal}, ${p.experience}, ${p.daysPerWeek}, ${p.sessionLength},
           ${p.equipment}, ${p.split}, ${p.injuries}, ${p.injuries ? sql`now()` : null})
        on conflict (user_id) do update set
          goal = excluded.goal,
          experience = excluded.experience,
          days_per_week = excluded.days_per_week,
          session_length = excluded.session_length,
          equipment = excluded.equipment,
          split = excluded.split,
          injuries = excluded.injuries,
          -- Keep the date consent was first given; without injuries there is
          -- nothing to consent to any more.
          health_consent_at = case
            when excluded.injuries is null then null
            else coalesce(public.profiles.health_consent_at, now())
          end
        returning goal, experience, days_per_week, session_length, equipment, split, injuries,
                  health_consent_at`;
      return toProfile(row);
    },

    async latestPlan(userId) {
      const [row] = await sql<StoredPlan[]>`
        select id, version, created_at, content as plan, model
        from public.plans where user_id = ${userId}
        order by version desc limit 1`;
      return row ?? null;
    },

    async planHistory(userId, limit = 20) {
      return sql<PlanRevision[]>`
        select id, version, created_at from public.plans
        where user_id = ${userId}
        order by version desc limit ${limit}`;
    },

    async createPlan(userId, plan, model) {
      // The next version is computed in the same statement, and the unique
      // (user_id, version) constraint rejects a concurrent duplicate. On that
      // rare collision, simply try again with the new maximum.
      for (let attempt = 1; ; attempt++) {
        try {
          const [row] = await sql<StoredPlan[]>`
            insert into public.plans (user_id, version, content, model)
            values (
              ${userId},
              (select coalesce(max(version), 0) + 1 from public.plans where user_id = ${userId}),
              ${sql.json(plan as never)},
              ${model}
            )
            returning id, version, created_at, content as plan, model`;
          return row;
        } catch (error) {
          const code = (error as { code?: string }).code;
          if (code !== UNIQUE_VIOLATION || attempt >= 3) throw error;
        }
      }
    },

    async exportData(userId) {
      const [profile] = await sql`
        select goal, experience, days_per_week, session_length, equipment, split, injuries,
               health_consent_at, created_at, updated_at
        from public.profiles where user_id = ${userId}`;
      const plans = await sql`
        select id, version, model, created_at, content
        from public.plans where user_id = ${userId} order by version`;
      return { profile: profile ?? null, plans: [...plans] };
    },

    async consumeQuota(scope, key, limit) {
      const rows = await sql`
        insert into public.email_quotas (scope, key, day, count)
        values (${scope}, ${key}, (now() at time zone 'Europe/Paris')::date, 1)
        on conflict (scope, key, day) do update
          set count = public.email_quotas.count + 1
          where public.email_quotas.count < ${limit}
        returning count`;
      // Old counters are useless after the day ends; keep the table tiny.
      if (Math.random() < 0.05) {
        await sql`delete from public.email_quotas
                  where day < (now() at time zone 'Europe/Paris')::date - 2`;
      }
      return rows.length > 0;
    },

    async consumeRateLimit(key, windowSeconds, max) {
      const rows = await sql<{ count: number; retry_after: number }[]>`
        with w as (
          select to_timestamp(floor(extract(epoch from now()) / ${windowSeconds}) * ${windowSeconds}) as start
        )
        insert into public.rate_limits (key, window_start, count)
        select ${key}, w.start, 1 from w
        on conflict (key, window_start) do update
          set count = public.rate_limits.count + 1
          where public.rate_limits.count < ${max}
        returning count,
          ceil(extract(epoch from (window_start + make_interval(secs => ${windowSeconds}) - now())))::int as retry_after`;
      if (Math.random() < 0.05) {
        await sql`delete from public.rate_limits where window_start < now() - interval '2 days'`;
      }
      if (rows.length > 0) return { allowed: true, retryAfter: 0 };
      const [{ seconds }] = await sql<{ seconds: number }[]>`
        select greatest(1, ceil(${windowSeconds} - mod(extract(epoch from now())::numeric, ${windowSeconds})))::int as seconds`;
      return { allowed: false, retryAfter: seconds };
    },

    async releaseQuota(scope, key) {
      await sql`
        update public.email_quotas set count = count - 1
        where scope = ${scope} and key = ${key}
          and day = (now() at time zone 'Europe/Paris')::date and count > 0`;
    },

    async ping() {
      await sql`select 1`;
    },

    close: () => sql.end({ timeout: 5 }),
  };
}
