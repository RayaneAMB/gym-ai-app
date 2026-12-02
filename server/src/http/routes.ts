import { Router, type Request, type Response } from "express";

import type { AccountService } from "../auth/accounts.js";
import type { AiService } from "../ai/index.js";
import { generatePlan, PlanGenerationError } from "../ai/generate.js";
import type { Repository, StoredPlan } from "../db/index.js";
import { planSchema } from "../domain/plan.js";
import { localeSchema } from "../domain/locale.js";
import { profileInputSchema } from "../domain/profile.js";
import { log } from "../lib/logger.js";
import { rateLimit } from "./rateLimit.js";

interface Deps {
  repo: Repository;
  ai: AiService;
  accounts: Pick<AccountService, "deleteUser">;
}

/** Re-validates a stored plan so the client only ever sees the current shape. */
function presentPlan(row: StoredPlan) {
  const parsed = planSchema.safeParse(row.plan);
  if (!parsed.success) return null;
  return {
    id: row.id,
    version: row.version,
    created_at: row.created_at,
    model: row.model,
    plan: parsed.data,
  };
}

export function profileRoutes({ repo }: Pick<Deps, "repo">) {
  const router = Router();

  /** The signed-in athlete's profile, or 204 when they haven't made one. */
  router.get("/", async (req, res) => {
    const profile = await repo.getProfile(req.userId!);
    if (!profile) return res.status(204).end();
    return res.json(profile);
  });

  router.put("/", async (req, res) => {
    const parsed = profileInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Profil invalide",
        code: "INVALID_PROFILE",
        details: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      });
    }
    const saved = await repo.saveProfile(req.userId!, parsed.data);
    return res.json(saved);
  });

  return router;
}

export function planRoutes({ repo, ai }: Pick<Deps, "repo" | "ai">) {
  const router = Router();

  /**
   * Generation is the only expensive call — it hits a paid model and takes
   * seconds — so it is capped per user.
   */
  const perMinute = rateLimit(repo, {
    name: "generate-minute",
    windowSeconds: 60,
    max: 5,
    message: "Trop de créations d'affilée. Patientez une minute.",
  });
  const perDay = rateLimit(repo, {
    name: "generate-day",
    windowSeconds: 86_400,
    max: 30,
    message: "Vous avez créé beaucoup de programmes aujourd'hui. Réessayez demain.",
  });

  router.get("/current", async (req, res) => {
    const row = await repo.latestPlan(req.userId!);
    if (!row) return res.status(204).end();
    const plan = presentPlan(row);
    if (!plan) {
      log.warn("Stored plan failed validation", { planId: row.id });
      return res
        .status(422)
        .json({ error: "Ce programme est illisible, créez-en un nouveau", code: "PLAN_CORRUPT" });
    }
    return res.json(plan);
  });

  router.get("/history", async (req, res) => {
    return res.json(await repo.planHistory(req.userId!));
  });

  /**
   * Streams the plan as it is written, as newline-delimited JSON events:
   *   start → partial* (→ reset → partial*)* → done | error
   * plus a periodic `ping` so proxies don't drop a quiet connection.
   */
  router.post("/generate", perMinute, perDay, async (req: Request, res: Response) => {
    const userId = req.userId!;
    const locale = localeSchema.parse(req.body?.locale);
    const profile = await repo.getProfile(userId);
    if (!profile) {
      return res.status(409).json({
        error: "Complétez votre profil avant de créer un programme",
        code: "PROFILE_REQUIRED",
      });
    }

    res.status(200).set({
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();

    const send = (event: Record<string, unknown>) => {
      if (!res.writableEnded) res.write(`${JSON.stringify(event)}\n`);
    };

    // If the athlete closes the tab, stop the model rather than pay for it.
    const abort = new AbortController();
    res.on("close", () => {
      if (!res.writableFinished) abort.abort();
    });
    const heartbeat = setInterval(() => send({ type: "ping" }), 10_000);

    send({ type: "start", demo: ai.demo });

    try {
      const { plan, model } = await generatePlan(profile, {
        streamer: ai.streamerFor(profile, locale),
        locale,
        models: ai.models,
        idleTimeoutMs: ai.idleTimeoutMs,
        totalTimeoutMs: ai.totalTimeoutMs,
        signal: abort.signal,
        onPartial: (partial) => send({ type: "partial", plan: partial }),
        onReset: () => send({ type: "reset" }),
      });

      const row = await repo.createPlan(userId, plan, model);
      send({ type: "done", plan: presentPlan(row) });
    } catch (error) {
      if (abort.signal.aborted) {
        log.info("Generation cancelled by the client", { userId });
      } else if (error instanceof PlanGenerationError) {
        log.error("Plan generation failed", { code: error.code, failures: error.failures });
        send({ type: "error", error: error.message, code: error.code });
      } else {
        log.error("Plan generation crashed", error);
        send({ type: "error", error: "La création du programme a échoué", code: "INTERNAL" });
      }
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
  });

  return router;
}

export function accountRoutes({ repo, accounts }: Pick<Deps, "repo" | "accounts">) {
  const router = Router();

  /** Everything stored about the athlete, as a downloadable JSON file (GDPR art. 15 and 20). */
  router.get("/export", async (req, res) => {
    const data = await repo.exportData(req.userId!);
    const date = new Date().toISOString().slice(0, 10);
    res.set("Content-Disposition", `attachment; filename="gymai-mes-donnees-${date}.json"`);
    res.set("Cache-Control", "no-store");
    return res.json({
      exportedAt: new Date().toISOString(),
      account: { id: req.userId, email: req.userEmail ?? null },
      ...data,
    });
  });

  /** Deletes the account and, through cascading foreign keys, all of its data. */
  router.delete("/", async (req, res) => {
    await accounts.deleteUser(req.userId!);
    log.info("Account deleted", { userId: req.userId });
    // The session cookie now points at nothing; clear it for the browser.
    res.clearCookie("better-auth.session_token", { path: "/" });
    res.clearCookie("__Secure-better-auth.session_token", { path: "/", secure: true });
    return res.status(204).end();
  });

  return router;
}
