import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { DURATION, EASE_OUT } from "../../lib/motion";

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
        <p className="text-sm text-[var(--color-ink-subtle)]">{message ?? "Chargement…"}</p>
      </motion.div>
    </div>
  );
}

const DEFAULT_PHASES = [
  "Lecture de votre profil",
  "Choix des exercices selon votre équipement",
  "Répartition du volume sur la semaine",
  "Réglage des séries, répétitions et RPE",
  "Vérification du programme",
];

/**
 * Generation takes 10–30 seconds. Instead of a bare spinner, show the kinds of
 * decisions being made so the wait reads as work, not as a hang. The phases
 * cycle on a timer — they describe the job, they do not claim exact progress.
 */
export function GeneratingScreen({
  title = "Création de votre programme",
  phases = DEFAULT_PHASES,
}: {
  title?: string;
  phases?: string[];
}) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase((p) => Math.min(p + 1, phases.length - 1));
    }, 3200);
    return () => window.clearInterval(id);
  }, [phases.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[100dvh] flex items-center justify-center px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.slow, ease: EASE_OUT }}
        className="w-full max-w-sm"
      >
        <PlateLoader />
        <h1 className="mt-8 text-2xl font-[800] tracking-[-0.02em] [font-stretch:110%]">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-ink-subtle)]">
          Cela prend généralement entre 10 et 30 secondes.
        </p>

        <ol className="mt-8 space-y-3">
          {phases.map((label, i) => {
            const state = i < phase ? "done" : i === phase ? "active" : "todo";
            return (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span className="relative flex w-4 h-4 items-center justify-center">
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors duration-500 ${
                      state === "todo" ? "bg-[var(--color-line-strong)]" : "bg-[var(--color-accent)]"
                    }`}
                  />
                  {state === "active" && (
                    <motion.span
                      className="absolute inset-0 rounded-full border border-[var(--color-accent)]"
                      animate={{ scale: [0.6, 1.4], opacity: [0.8, 0] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                </span>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={state}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    className={
                      state === "active"
                        ? "text-[var(--color-ink)]"
                        : state === "done"
                          ? "text-[var(--color-ink-subtle)]"
                          : "text-[var(--color-ink-faint)]"
                    }
                  >
                    {label}
                  </motion.span>
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </motion.div>
    </div>
  );
}
