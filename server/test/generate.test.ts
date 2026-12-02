import { describe, expect, it, vi } from "vitest";

import { generatePlan, PlanGenerationError } from "../src/ai/generate.js";
import { buildDemoPlan, createDemoStreamer } from "../src/ai/mock.js";
import { ProviderError, type CompletionStreamer } from "../src/ai/streamer.js";
import type { TrainingProfile } from "../src/domain/profile.js";

const profile: TrainingProfile = {
  goal: "strength",
  experience: "advanced",
  daysPerWeek: 3,
  sessionLength: 45,
  equipment: "dumbbells",
  split: "full_body",
  injuries: null,
  healthConsent: false,
};

const fast = { idleTimeoutMs: 500, totalTimeoutMs: 5_000 };

function textStreamer(text: string): CompletionStreamer {
  return async function* () {
    yield text;
  };
}

describe("generatePlan", () => {
  it("streams partial plans and returns a validated plan", async () => {
    const partials: number[] = [];
    const { plan, model } = await generatePlan(profile, {
      ...fast,
      streamer: createDemoStreamer(profile, "fr", { chunkSize: 40, delayMs: 0 }),
      models: ["demo"],
      onPartial: (p) => partials.push(p.weeklySchedule.length),
    });

    expect(model).toBe("demo");
    expect(plan.weeklySchedule).toHaveLength(3);
    expect(partials.length).toBeGreaterThan(3);
    expect(partials.at(-1)).toBe(3);
  });

  it("re-asks the same model with the validation error, then succeeds", async () => {
    const calls: number[] = [];
    const streamer: CompletionStreamer = async function* ({ messages }) {
      calls.push(messages.length);
      if (calls.length === 1) yield '{"overview": {}, "weeklySchedule": []}';
      else yield JSON.stringify(buildDemoPlan(profile));
    };

    const { plan } = await generatePlan(profile, { ...fast, streamer, models: ["m1"] });
    expect(plan.weeklySchedule).toHaveLength(3);
    // Second call carries the feedback message.
    expect(calls).toEqual([2, 3]);
  });

  it("falls back to the next model when one is unavailable", async () => {
    const seen: string[] = [];
    const streamer: CompletionStreamer = async function* ({ model }) {
      seen.push(model);
      if (model === "retired") throw new ProviderError("model not found", 404, true);
      yield JSON.stringify(buildDemoPlan(profile));
    };

    const { model } = await generatePlan(profile, { ...fast, streamer, models: ["retired", "live"] });
    expect(model).toBe("live");
    expect(seen).toEqual(["retired", "live"]);
  });

  it("stops at once on a rejected API key instead of trying every model", async () => {
    const streamer = vi.fn<CompletionStreamer>(async function* () {
      throw new ProviderError("invalid key", 401, false);
    });
    await expect(
      generatePlan(profile, { ...fast, streamer, models: ["a", "b", "c"] }),
    ).rejects.toMatchObject({ code: "AI_CONFIG" });
    expect(streamer).toHaveBeenCalledTimes(1);
  });

  it("gives up on a model that goes silent, and tells the client to reset", async () => {
    const resets = vi.fn();
    const streamer: CompletionStreamer = async function* ({ model, signal }) {
      if (model === "stuck") {
        yield '{"overview": {"goal": "Force"}, ';
        await new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
      }
      yield JSON.stringify(buildDemoPlan(profile));
    };

    const { model } = await generatePlan(profile, {
      ...fast,
      idleTimeoutMs: 50,
      streamer,
      models: ["stuck", "ok"],
      onPartial: () => {},
      onReset: resets,
    });
    expect(model).toBe("ok");
    expect(resets).toHaveBeenCalledTimes(1);
  });

  it("enforces the total time budget", async () => {
    const streamer: CompletionStreamer = async function* ({ signal }) {
      // Keeps sending something so the idle timer never fires.
      while (!signal.aborted) {
        yield " ";
        await new Promise((r) => setTimeout(r, 5));
      }
      throw signal.reason;
    };
    const error = await generatePlan(profile, {
      idleTimeoutMs: 1_000,
      totalTimeoutMs: 80,
      streamer,
      models: ["slow"],
    }).catch((e) => e);
    expect(error).toBeInstanceOf(PlanGenerationError);
    expect(error.code).toBe("AI_TIMEOUT");
  });

  it("reports failure when every model returns nonsense", async () => {
    await expect(
      generatePlan(profile, { ...fast, streamer: textStreamer("pas de json"), models: ["a", "b"] }),
    ).rejects.toMatchObject({ code: "AI_UNAVAILABLE" });
  });
});

describe("languages", () => {
  it("writes the demo plan in English when asked", () => {
    const fr = buildDemoPlan(profile, "fr");
    const en = buildDemoPlan(profile, "en");
    expect(fr.weeklySchedule[0].day).toBe("Lundi");
    expect(en.weeklySchedule[0].day).toBe("Monday");
    expect(en.weeklySchedule[0].focus).toBe("Full body");
    expect(en.weeklySchedule[0].exercises[0].name).toBe("Goblet squat");
    expect(en.weeklySchedule[0].exercises[1].name).toBe("Dumbbell floor press");
    expect(en.progression).toMatch(/^Weeks 1 to 4/);
  });

  it("asks the model for content in the user's language", async () => {
    const prompts: string[] = [];
    const streamer: CompletionStreamer = async function* ({ messages }) {
      prompts.push(messages[1].content);
      yield JSON.stringify(buildDemoPlan(profile, "en"));
    };
    await generatePlan(profile, { ...fast, streamer, models: ["m"], locale: "en" });
    expect(prompts[0]).toContain("rédigé en anglais (English)");
    expect(prompts[0]).toContain('"day": "Monday"');
  });
});
