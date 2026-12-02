import type {
  GenerationEvent,
  PlanRevision,
  TrainingPlan,
  TrainingProfile,
} from "../types";
import { currentLanguage } from "../i18n";

/**
 * Left empty in development so requests go through the Vite proxy (see
 * vite.config.ts) and stay same-origin. Set VITE_API_URL for deployed builds.
 */
const BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

/** An API response that carried a structured error body. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  /** The form field the error is about, when the API says so. */
  readonly field?: string;

  constructor(message: string, status: number, code?: string, field?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.field = field;
  }
}

let onUnauthorized: (() => void) | null = null;

/**
 * Registered by the auth provider. Called once when the API rejects the
 * session, so the app can sign out cleanly and send the user back to sign-in
 * instead of leaving them on a page that silently stopped working.
 */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

async function failure(response: Response): Promise<ApiError> {
  const payload = await response.json().catch(() => null);
  if (response.status === 401) onUnauthorized?.();
  return new ApiError(
    payload?.error ??
      (response.status >= 500
        ? "Le serveur ne répond pas correctement. Réessayez dans un instant."
        : `La requête a échoué (${response.status})`),
    response.status,
    payload?.code,
    payload?.field,
  );
}

/** For the public routes that work without a session (sign-up, password reset). */
async function publicPost(path: string, body: unknown): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Serveur injoignable. Vérifiez votre connexion.", 0, "NETWORK");
  }
  if (!response.ok) throw await failure(response);
}

async function send(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    // The session is an HTTP-only cookie, sent along automatically.
    return await fetch(`${BASE_URL}/api${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init.body === undefined ? {} : { "content-type": "application/json" }),
        ...init.headers,
      },
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new ApiError("Serveur injoignable. Vérifiez votre connexion.", 0, "NETWORK");
  }
}

/**
 * Returns `null` for 204, which the API uses to say "nothing saved yet" —
 * an empty profile or plan is a normal state, not an error.
 */
async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const response = await send(path, init);
  if (response.status === 204) return null;
  if (!response.ok) throw await failure(response);
  return (await response.json()) as T;
}

/**
 * Starts a generation and calls `onEvent` for each streamed event. Resolves
 * with the stored plan, or rejects with the server's error.
 */
async function generatePlan(
  onEvent: (event: GenerationEvent) => void,
  signal?: AbortSignal,
): Promise<TrainingPlan> {
  // The plan is written in the user's language.
  const response = await send("/plan/generate", {
    method: "POST",
    signal,
    body: JSON.stringify({ locale: currentLanguage() }),
  });
  if (!response.ok || !response.body) throw await failure(response);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let result: TrainingPlan | null = null;

  for (;;) {
    const { value, done } = await reader.read();
    if (value) buffer += value;

    let newline: number;
    while ((newline = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line) continue;

      const event = JSON.parse(line) as GenerationEvent;
      if (event.type === "error") throw new ApiError(event.error, 502, event.code);
      if (event.type === "done") result = event.plan;
      onEvent(event);
    }

    if (done) break;
  }

  if (!result) {
    throw new ApiError("La connexion a été interrompue pendant la création.", 0, "STREAM_CLOSED");
  }
  return result;
}

export const api = {
  auth: {
    signUp: (input: {
      email: string;
      password: string;
      name?: string;
      acceptedTerms: true;
      termsVersion: string;
    }) => publicPost("/auth/sign-up", { ...input, locale: currentLanguage() }),
    recover: (email: string) => publicPost("/auth/recover", { email, locale: currentLanguage() }),
  },

  getProfile: () => request<TrainingProfile>("/profile"),

  saveProfile: (profile: TrainingProfile) =>
    request<TrainingProfile>("/profile", { method: "PUT", body: JSON.stringify(profile) }),

  getCurrentPlan: () => request<TrainingPlan>("/plan/current"),

  getPlanHistory: () => request<PlanRevision[]>("/plan/history"),

  generatePlan,

  deleteAccount: () => request<null>("/account", { method: "DELETE" }),

  /** Downloads everything stored about the athlete as a JSON file. */
  async downloadMyData() {
    const response = await send("/account/export");
    if (!response.ok) throw await failure(response);
    const blob = await response.blob();
    const name =
      response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ??
      "gymai-mes-donnees.json";
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};
