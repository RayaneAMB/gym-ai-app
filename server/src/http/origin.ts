import type { IncomingHttpHeaders } from "node:http";

type AnyHeaders = IncomingHttpHeaders | Headers;

function header(headers: AnyHeaders, name: string): string | undefined {
  const value = headers instanceof Headers ? headers.get(name) : headers[name];
  const first = Array.isArray(value) ? value[0] : value;
  // A proxy chain lists several values: the first one is the client's.
  return first?.split(",")[0]?.trim() || undefined;
}

/**
 * The host the browser sent the request to. Behind Vercel (or the Vite proxy
 * in development), it is in X-Forwarded-Host; otherwise in Host.
 */
export function requestHost(headers: AnyHeaders): string | undefined {
  return header(headers, "x-forwarded-host") ?? header(headers, "host");
}

/** The site's own origin, as the browser sees it, rebuilt from the request. */
export function requestOrigin(headers: AnyHeaders): string | undefined {
  const host = requestHost(headers);
  if (!host) return undefined;
  const proto = header(headers, "x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}
