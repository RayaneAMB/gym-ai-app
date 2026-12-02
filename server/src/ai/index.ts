import type { Config } from "../config.js";
import type { Locale } from "../domain/locale.js";
import type { TrainingProfile } from "../domain/profile.js";
import { createDemoStreamer } from "./mock.js";
import { createOpenAIStreamer, defaultReasoningEffort, type CompletionStreamer } from "./streamer.js";

export interface AiService {
  /** True when no key is configured and plans are demo plans. */
  demo: boolean;
  models: string[];
  idleTimeoutMs: number;
  totalTimeoutMs: number;
  streamerFor(profile: TrainingProfile, locale: Locale): CompletionStreamer;
}

export function createAiService(config: Config): AiService {
  const base = {
    idleTimeoutMs: config.AI_IDLE_TIMEOUT_MS,
    totalTimeoutMs: config.AI_TOTAL_TIMEOUT_MS,
  };

  if (!config.AI_API_KEY) {
    return {
      ...base,
      demo: true,
      models: ["demo"],
      streamerFor: (profile, locale) => createDemoStreamer(profile, locale),
    };
  }

  const streamer = createOpenAIStreamer({
    baseURL: config.AI_BASE_URL,
    apiKey: config.AI_API_KEY,
    reasoningEffort: defaultReasoningEffort(config.AI_BASE_URL),
  });

  return { ...base, demo: false, models: config.AI_MODELS, streamerFor: () => streamer };
}
