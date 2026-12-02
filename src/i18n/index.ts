import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "./en";
import fr, { type Dict } from "./fr";

export const LANGUAGES = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
] as const;
export type Language = (typeof LANGUAGES)[number]["code"];

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: Dict };
  }
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    fallbackLng: "fr",
    supportedLngs: ["fr", "en"],
    nonExplicitSupportedLngs: true,
    load: "languageOnly",
    interpolation: { escapeValue: false },
    detection: {
      // A choice made in the app wins; otherwise follow the browser.
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "gymai-lang",
      caches: ["localStorage"],
    },
  });

/** "fr-FR" → "fr"; anything unsupported → French. */
export function currentLanguage(): Language {
  return i18n.resolvedLanguage === "en" ? "en" : "fr";
}

/** Locale for dates and numbers. */
export function dateLocale() {
  return currentLanguage() === "en" ? "en-GB" : "fr-FR";
}

function syncDocument() {
  const lang = currentLanguage();
  document.documentElement.lang = lang;
  document.title = i18n.t("meta.title");
  document.querySelector('meta[name="description"]')?.setAttribute("content", i18n.t("meta.description"));
}

i18n.on("languageChanged", syncDocument);
syncDocument();

export default i18n;
