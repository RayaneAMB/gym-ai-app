import { z } from "zod";

/** Languages the app speaks. Plans and e-mails are written in the user's one. */
export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Anything unknown or missing falls back to French. */
export const localeSchema = z.enum(LOCALES).catch("fr");
