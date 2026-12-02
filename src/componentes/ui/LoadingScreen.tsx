import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { DURATION } from "../../lib/motion";

export function Spinner({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Chargement"
      className={`${className} rounded-full border-2 border-[var(--color-line-strong)] border-t-[var(--color-accent)] animate-spin`}
    />
  );
}

/** Five plates loading onto a bar, one after another — the app's loading signature. */
function PlateLoader() {
  const heights = [14, 22, 30, 22, 14];
  return (
    <div className="flex items-center gap-1.5 h-10" aria-hidden="true">
      {heights.map((h, i) => (
        <motion.span
          key={i}
          className="w-1.5 rounded-full bg-[var(--color-accent)]"
          style={{ height: h }}
          animate={{ scaleY: [0.35, 1, 0.35], opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

export function LoadingScreen({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[100dvh] flex items-center justify-center px-6"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15, duration: DURATION.base }}
        className="flex flex-col items-center gap-5 text-center max-w-xs"
      >
        <PlateLoader />
        <p className="text-sm text-[var(--color-ink-subtle)]">{message ?? t("common.loading")}</p>
      </motion.div>
    </div>
  );
}
