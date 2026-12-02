/**
 * Everything the legal pages say about who runs the site and with whom. Keep
 * it accurate: if a provider or setting changes, update it here and bump
 * LAST_UPDATED.
 */

export const LAST_UPDATED = "2 décembre 2026";
export const LAST_UPDATED_EN = "2 December 2026";
/** Shown at sign-up and stored with the acceptance in the user's metadata. */
export const TERMS_VERSION = "2026-12-02";

export const PUBLISHER = {
  name: "Rayane Ambar",
  status: "particulier, à titre non professionnel",
  email: "contact.rayanamb@gmail.com",
};

export const HOSTS = [
  {
    role: "Site web et API",
    name: "Vercel Inc.",
    address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
    url: "https://vercel.com",
  },
  {
    role: "Base de données (comptes, profils, programmes)",
    name: "Neon, Inc.",
    address: "San Francisco, CA, États-Unis — données hébergées à Francfort (AWS eu-central-1)",
    url: "https://neon.tech",
  },
];

/**
 * Whether the Gemini API key belongs to a paid (billing-enabled) project.
 * On the free tier, Google's terms allow it to use prompts to improve its
 * products; the privacy page says so honestly until this is switched on.
 * Set to true once billing is enabled on the Google AI Studio project.
 */
export const AI_PAID_TIER = false;

/** Where the Neon project's data lives (AWS Europe Central 1). */
export const DATA_REGION = "Union européenne (Francfort)";
