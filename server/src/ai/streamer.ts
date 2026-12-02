import OpenAI from "openai";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CompletionRequest {
  model: string;
  messages: ChatMessage[];
  signal: AbortSignal;
}

/** Yields the model's text as it arrives. The one seam between this API and any AI provider. */
export type CompletionStreamer = (request: CompletionRequest) => AsyncIterable<string>;

/** Raised when retrying cannot help: wrong key, unknown model, exhausted quota. */
export class ProviderError extends Error {
  constructor(
    message: string,
    readonly status: number | undefined,
    readonly retryableWithOtherModel: boolean,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

interface Options {
  baseURL: string;
  apiKey: string;
  /** Gemini's "thinking" adds latency a JSON plan doesn't need. */
  reasoningEffort?: "none" | "low" | "medium" | "high";
}

/**
 * Works with any OpenAI-compatible endpoint: Gemini, OpenAI, OpenRouter,
 * Mistral, a local server… Retries are handled by the caller, which knows
 * whether to rephrase or move on to another model, so the SDK's own are off.
 */
export function createOpenAIStreamer({ baseURL, apiKey, reasoningEffort }: Options): CompletionStreamer {
  const client = new OpenAI({ baseURL, apiKey, maxRetries: 0, timeout: 30_000 });

  return async function* stream({ model, messages, signal }) {
    let response;
    try {
      response = await client.chat.completions.create(
        {
          model,
          messages,
          stream: true,
          temperature: 0.7,
          response_format: { type: "json_object" },
          ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
        },
        { signal },
      );
    } catch (error) {
      throw toProviderError(error);
    }

    try {
      for await (const chunk of response) {
        const text = chunk.choices[0]?.delta?.content;
        if (text) yield text;
      }
    } catch (error) {
      throw toProviderError(error);
    }
  };
}

function toProviderError(error: unknown): unknown {
  if (!(error instanceof OpenAI.APIError) || error instanceof OpenAI.APIUserAbortError) return error;
  const status = error.status;
  // A bad key fails identically on every model: no point trying the others.
  if (status === 401 || status === 403) {
    return new ProviderError("Clé d'API IA refusée par le fournisseur", status, false);
  }
  return new ProviderError(error.message, status, true);
}

export function defaultReasoningEffort(baseURL: string): Options["reasoningEffort"] {
  return baseURL.includes("generativelanguage.googleapis.com") ? "low" : undefined;
}
