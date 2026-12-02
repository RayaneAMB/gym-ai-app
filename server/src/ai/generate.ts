import { planSchema, type TrainingPlanContent } from "../domain/plan.js";
import type { Locale } from "../domain/locale.js";
import type { TrainingProfile } from "../domain/profile.js";
import { parseJsonObject } from "../lib/json.js";
import { log } from "../lib/logger.js";
import { parsePartialJson, toPartialPlan, type PartialPlan } from "./partial.js";
import { buildPrompt, SYSTEM_PROMPT } from "./prompt.js";
import { ProviderError, type ChatMessage, type CompletionStreamer } from "./streamer.js";

export class PlanGenerationError extends Error {
  constructor(
    message: string,
    readonly code: "AI_UNAVAILABLE" | "AI_TIMEOUT" | "AI_CONFIG",
    readonly failures: string[] = [],
  ) {
    super(message);
    this.name = "PlanGenerationError";
  }
}

export interface GenerateOptions {
  streamer: CompletionStreamer;
  models: string[];
  /** Language the plan is written in. */
  locale?: Locale;
  idleTimeoutMs: number;
  totalTimeoutMs: number;
  /** Aborted when the client goes away: stop paying for tokens nobody will read. */
  signal?: AbortSignal;
  onPartial?: (plan: PartialPlan) => void;
  /** A model failed mid-stream and another is starting over. */
  onReset?: () => void;
}

const ATTEMPTS_PER_MODEL = 2;

/**
 * Streams a plan from the first model that produces a valid one.
 *
 * Each model gets a second attempt with the validation error fed back to it.
 * A model that is unavailable (unknown, rate-limited, down) is skipped. Two
 * timers bound the wait: an idle timeout per attempt, and a total budget for
 * the whole generation, so a stuck provider can never hang the request.
 */
export async function generatePlan(
  profile: TrainingProfile,
  options: GenerateOptions,
): Promise<{ plan: TrainingPlanContent; model: string }> {
  const { streamer, models, idleTimeoutMs, totalTimeoutMs, onPartial, onReset } = options;
  const deadline = AbortSignal.timeout(totalTimeoutMs);
  const outer = options.signal ? AbortSignal.any([deadline, options.signal]) : deadline;

  const prompt = buildPrompt(profile, options.locale ?? "fr");
  const failures: string[] = [];
  let emittedSomething = false;

  for (const model of models) {
    for (let attempt = 1; attempt <= ATTEMPTS_PER_MODEL; attempt++) {
      if (outer.aborted) break;

      const messages: ChatMessage[] = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ];
      const previous = failures.at(-1);
      if (attempt > 1 && previous) {
        messages.push({
          role: "user",
          content:
            `Ta réponse précédente a été rejetée : ${previous}. ` +
            "Renvoie uniquement un objet JSON valide respectant exactement la structure demandée.",
        });
      }

      if (emittedSomething) onReset?.();
      emittedSomething = false;

      const idle = new AbortController();
      let idleTimer = setTimeout(() => idle.abort(), idleTimeoutMs);
      const signal = AbortSignal.any([outer, idle.signal]);

      try {
        let text = "";
        let lastSnapshot = "";

        for await (const chunk of streamer({ model, messages, signal })) {
          clearTimeout(idleTimer);
          idleTimer = setTimeout(() => idle.abort(), idleTimeoutMs);
          text += chunk;

          if (onPartial) {
            const partial = toPartialPlan(parsePartialJson(text));
            if (partial && partial.weeklySchedule.length + (partial.overview.goal ? 1 : 0) > 0) {
              const snapshot = JSON.stringify(partial);
              if (snapshot !== lastSnapshot) {
                lastSnapshot = snapshot;
                emittedSomething = true;
                onPartial(partial);
              }
            }
          }
        }
        clearTimeout(idleTimer);

        const plan = planSchema.parse(parseJsonObject(text));
        if (plan.weeklySchedule.length !== profile.daysPerWeek) {
          log.warn("Model returned an unexpected number of sessions", {
            model,
            expected: profile.daysPerWeek,
            got: plan.weeklySchedule.length,
          });
        }
        log.info("Plan generated", { model, attempt, sessions: plan.weeklySchedule.length });
        return { plan, model };
      } catch (error) {
        clearTimeout(idleTimer);

        if (options.signal?.aborted) {
          throw new PlanGenerationError("Génération annulée", "AI_UNAVAILABLE", failures);
        }
        if (deadline.aborted) {
          throw new PlanGenerationError(
            "La génération a pris trop de temps. Réessayez dans un instant.",
            "AI_TIMEOUT",
            failures,
          );
        }

        const message = idle.signal.aborted
          ? `aucune réponse du modèle pendant ${Math.round(idleTimeoutMs / 1000)} s`
          : error instanceof Error
            ? error.message
            : String(error);
        failures.push(message);
        log.warn("Plan generation attempt failed", { model, attempt, message });

        if (error instanceof ProviderError) {
          if (!error.retryableWithOtherModel) {
            throw new PlanGenerationError(
              "Le service d'IA est mal configuré. Vérifiez la clé d'API du serveur.",
              "AI_CONFIG",
              failures,
            );
          }
          break; // Rephrasing won't fix an unavailable model: try the next one.
        }
        if (idle.signal.aborted) break;
      }
    }
  }

  if (deadline.aborted) {
    throw new PlanGenerationError(
      "La génération a pris trop de temps. Réessayez dans un instant.",
      "AI_TIMEOUT",
      failures,
    );
  }
  throw new PlanGenerationError(
    "Impossible de générer un programme pour le moment. Réessayez dans quelques instants.",
    "AI_UNAVAILABLE",
    failures,
  );
}
