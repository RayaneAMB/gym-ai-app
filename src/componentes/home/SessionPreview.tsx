import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DURATION, EASE_OUT, SPRING } from "../../lib/motion";

/** Numbers only: names and rest times come from i18n (preview.rows). */
const ROWS = [
  { sets: "4", reps: "6–8", rpe: 8 },
  { sets: "4", reps: "8–10", rpe: 8 },
  { sets: "3", reps: "8–12", rpe: 7 },
  { sets: "3", reps: "12–15", rpe: 7 },
  { sets: "3", reps: "10–12", rpe: 9 },
];

const ROW_INTERVAL = 520;
const START_DELAY = 900;

function rpeColor(rpe: number) {
  if (rpe >= 9) return "var(--color-danger)";
  if (rpe >= 8) return "var(--color-warn)";
  return "var(--color-accent)";
}

/**
 * The landing page's one orchestrated moment: a real-looking session being
 * written row by row, the way the generated plan reads in the app. It plays
 * once on load — it demonstrates the product, it doesn't loop for attention.
 */
export default function SessionPreview() {
  const { t } = useTranslation();
  const chips = t("preview.chips", { returnObjects: true });
  const rowText = t("preview.rows", { returnObjects: true });
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // On narrow screens the panel sits below the fold: start writing when it is
  // actually seen, not while nobody is looking.
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [count, setCount] = useState(reduce ? ROWS.length : 0);

  useEffect(() => {
    if (reduce || !inView) return;
    let n = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        n += 1;
        setCount(n);
        if (n >= ROWS.length) window.clearInterval(interval);
      }, ROW_INTERVAL);
    }, START_DELAY);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [reduce, inView]);

  const done = count >= ROWS.length;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.25 }}
      style={{ transformPerspective: 1200 }}
      className="relative w-full max-w-xl xl:max-w-none"
      aria-label={t("preview.aria")}
      role="img"
    >
      {/* Volt halo sits behind the panel only, so the page stays dark. */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-8 -inset-y-10 bg-[radial-gradient(closest-side,rgb(204_255_0/0.14),transparent)] blur-2xl"
      />

      <div className="relative rounded-[20px] border border-[var(--color-line-strong)] bg-[var(--color-surface)]/90 backdrop-blur shadow-[0_40px_80px_-32px_rgb(0_0_0/0.9)] overflow-hidden">
        {/* Inputs the session was built from */}
        <div className="px-5 pt-5 pb-4 border-b border-[var(--color-line)]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <p className="text-[13px] text-[var(--color-ink-subtle)]">{t("preview.profile")}</p>
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.span
                  key="ready"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={SPRING}
                  className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-[12px] font-semibold"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
                  {t("preview.ready")}
                </motion.span>
              ) : (
                <motion.span
                  key="writing"
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex items-center gap-2 h-6 px-2.5 rounded-full border border-[var(--color-line-strong)] text-[var(--color-ink-muted)] text-[12px]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
                  {t("preview.writing")}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {chips.map((input) => (
              <span
                key={input}
                className="h-7 inline-flex items-center px-2.5 rounded-md bg-[rgb(var(--overlay)/0.04)] border border-[var(--color-line)] text-[12px] text-[var(--color-ink-muted)]"
              >
                {input}
              </span>
            ))}
          </div>
        </div>

        {/* Session */}
        <div className="px-5 pt-4 pb-2">
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="text-lg font-[800] tracking-[-0.02em] [font-stretch:112%]">
              {t("preview.session")}
            </h3>
            <span className="text-[12px] text-[var(--color-ink-faint)] tabular">{t("preview.duration")}</span>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 text-[11px] text-[var(--color-ink-faint)] pb-2 border-b border-[var(--color-line)]">
            <span>{t("preview.exercise")}</span>
            <span className="text-right">{t("preview.setsReps")}</span>
            <span className="text-right hidden sm:block">{t("preview.rest")}</span>
            <span className="text-right">{t("preview.rpe")}</span>
          </div>

          <ul className="min-h-[230px]">
            {ROWS.map((row, i) => {
              const visible = i < count;
              const writing = i === count && !done;
              return (
                <li
                  key={i}
                  className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 items-center h-[46px] border-b border-[var(--color-line)] last:border-0 text-[13px]"
                >
                  {visible ? (
                    <>
                      <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: DURATION.base, ease: EASE_OUT }}
                        className="font-medium text-[var(--color-ink)] truncate"
                      >
                        {rowText[i]?.name}
                      </motion.span>
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.08 }}
                        className="text-right tabular text-[var(--color-ink-muted)]"
                      >
                        {row.sets} × {row.reps}
                      </motion.span>
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.12 }}
                        className="text-right tabular text-[var(--color-ink-subtle)] hidden sm:block"
                      >
                        {rowText[i]?.rest}
                      </motion.span>
                      <span className="flex items-center justify-end gap-2 w-14">
                        <span className="relative h-1 w-7 rounded-full bg-[var(--color-line-strong)] overflow-hidden">
                          <motion.span
                            className="absolute inset-y-0 left-0 rounded-full"
                            style={{ background: rpeColor(row.rpe) }}
                            initial={{ width: 0 }}
                            animate={{ width: `${(row.rpe / 10) * 100}%` }}
                            transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 }}
                          />
                        </span>
                        <span className="tabular font-semibold" style={{ color: rpeColor(row.rpe) }}>
                          {row.rpe}
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="col-span-4 flex items-center gap-2">
                      <span
                        className={`h-2.5 rounded-full bg-[var(--color-line)] ${
                          writing ? "w-40" : "w-28 opacity-50"
                        }`}
                      />
                      {writing && (
                        <span className="w-px h-4 bg-[var(--color-accent)] animate-[caret-blink_0.9s_steps(1)_infinite]" />
                      )}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
