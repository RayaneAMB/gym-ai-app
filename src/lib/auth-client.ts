import { createAuthClient } from "better-auth/react";

/**
 * Client for the Better Auth endpoints served by our API under /api/auth.
 * The site and the API share an origin (Vite proxy in development, one
 * Vercel domain in production), so the session travels as an HTTP-only
 * cookie: no token is ever stored in JavaScript.
 *
 * Sign-up and password-reset requests do not go through here: they use our
 * own routes (src/lib/api.ts → api.auth), which apply the e-mail limits.
 */
export const authClient = createAuthClient({
  baseURL: `${(import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "") || window.location.origin}/api/auth`,
});

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}
