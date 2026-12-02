import i18n from "../i18n";
import fr from "../i18n/fr";
import { ApiError } from "./api";

type ApiCode = keyof typeof fr.apiErrors;
type AuthCode = keyof typeof fr.authErrors;

const isApiCode = (code: string | undefined): code is ApiCode => Boolean(code && code in fr.apiErrors);
const isAuthCode = (code: string | undefined): code is AuthCode => Boolean(code && code in fr.authErrors);

/** Shape of the errors returned by the Better Auth client. */
interface AuthClientError {
  code?: string;
  status?: number;
  message?: string;
}

function isAuthClientError(error: unknown): error is AuthClientError {
  return typeof error === "object" && error !== null && ("code" in error || "status" in error) && !(error instanceof Error);
}

/**
 * Turns any error into a sentence in the user's language: API errors from
 * their code (the server's own text is French), Better Auth errors from
 * theirs, anything else from `fallback`.
 */
export function errorMessage(error: unknown, fallback: ApiCode = "INTERNAL"): string {
  if (error instanceof ApiError) {
    if (isApiCode(error.code)) return i18n.t(`apiErrors.${error.code}`);
    if (error.status >= 500) return i18n.t("apiErrors.SERVER");
    return i18n.t(`apiErrors.${fallback}`);
  }
  if (isAuthClientError(error)) {
    if (isAuthCode(error.code)) return i18n.t(`authErrors.${error.code}`);
    if (error.status === 429) return i18n.t("authErrors.TOO_MANY_REQUESTS");
    if (error.status === 0 || error.status === undefined) return i18n.t("authErrors.network");
    return i18n.t("authErrors.unexpected");
  }
  if (error instanceof TypeError) return i18n.t("authErrors.network");
  return i18n.t(`apiErrors.${fallback}`);
}
