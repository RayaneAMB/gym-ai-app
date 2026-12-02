import { AnimatePresence, motion } from "framer-motion";
import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LANGUAGES, currentLanguage } from "../../i18n";
import { SPRING } from "../../lib/motion";

/**
 * One button: shows the current language, and switches to the other one on
 * click. The code flips like a card to show what changed.
 */
export function LanguageToggle({ className = "" }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const current = LANGUAGES.find((l) => l.code === currentLanguage()) ?? LANGUAGES[0];
  const next = LANGUAGES.find((l) => l.code !== current.code) ?? LANGUAGES[1];

  return (
    <button
      onClick={() => void i18n.changeLanguage(next.code)}
      aria-label={t("nav.switchLanguage", { lang: next.label })}
      title={next.label}
      lang={next.code}
      className={`group flex items-center gap-1.5 h-9 pl-2.5 pr-3 rounded-full border border-[var(--color-line-strong)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-line-hover)] transition-colors ${className}`}
    >
      <Languages
        className="w-4 h-4 transition-transform duration-500 group-hover:rotate-[20deg]"
        aria-hidden="true"
      />
      <span className="relative h-5 w-6 overflow-hidden" style={{ perspective: 200 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={current.code}
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 90, opacity: 0 }}
            transition={SPRING}
            className="absolute inset-0 flex items-center justify-center text-[12.5px] font-bold tracking-wide"
          >
            {current.short}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
