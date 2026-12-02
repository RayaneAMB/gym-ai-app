import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, RotateCcw, X } from "lucide-react";

import type { GenerationState } from "../../context/auth-context";
import { useAuth } from "../../hooks/useAuth";
import { DURATION, EASE_OUT, SPRING } from "../../lib/motion";
import type { PartialDay, PartialExercise } from "../../types";
import { Button } from "../ui/Button";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";

function expectedExercises(sessionLength: number) {
  if (sessionLength <= 30) return 4;
  if (sessionLength <= 45) return 5;
  if (sessionLength <= 60) return 6;
  return 7;
}

function rpeColor(rpe: number) {
  if (rpe >= 9) return "var(--color-danger)";
  if (rpe >= 8) return "var(--color-warn)";
  return "var(--color-accent)";
}

// ── Exercise row ─────────────────────────────────────────────────────────────

function ExerciseLine({ exercise }: { exercise: PartialExercise }) {
  const volume = exercise.sets && exercise.reps ? `${exercise.sets} × ${exercise.reps}` : null;
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT }}
      className="flex items-center gap-3 py-2.5 border-b border-[var(--color-line)] last:border-0"
    >
      <span className="flex-1 min-w-0 text-[13.5px] font-medium text-[var(--color-ink)] truncate">
        {exercise.name}
      </span>

      <span className="w-16 text-right text-[12.5px] tabular text-[var(--color-ink-muted)]">
        <AnimatePresence mode="wait" initial={false}>
          {volume ? (
            <motion.span
              key="v"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.base }}
            >
              {volume}
            </motion.span>
          ) : (
            <motion.span
              key="s"
              exit={{ opacity: 0 }}
              className="inline-block h-2 w-10 rounded-full bg-[var(--color-line-strong)] animate-pulse"
            />
          )}
        </AnimatePresence>
      </span>

      <span className="relative h-1 w-8 rounded-full bg-[var(--color-line-strong)] overflow-hidden" aria-hidden="true">
        {exercise.rpe !== undefined && (
          <motion.span
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: rpeColor(exercise.rpe) }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(exercise.rpe, 10) * 10}%` }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          />
        )}
      </span>
    </motion.li>
  );
}

// ── Session card ─────────────────────────────────────────────────────────────

type CardState = "waiting" | "writing" | "done";

function SessionCard({
  index,
  day,
  state,
  expected,
}: {
  index: number;
  day?: PartialDay;
  state: CardState;
  expected: number;
}) {
  const { t } = useTranslation();
  const writing = state === "writing";
  const pending = Math.max(0, expected - (day?.exercises.length ?? 0));

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING, delay: index * 0.05 }}
      className={`relative rounded-[18px] border p-5 overflow-hidden transition-[border-color,background-color,box-shadow] duration-500 ${
        state === "waiting"
          ? "border-dashed border-[var(--color-line-strong)] bg-transparent"
          : writing
            ? "border-[var(--color-accent)]/50 bg-[var(--color-surface)] shadow-[0_0_0_4px_rgb(204_255_0/0.06),0_24px_60px_-30px_rgb(204_255_0/0.35)]"
            : "border-[var(--color-line)] bg-[var(--color-surface)]"
      }`}
    >
      {/* Sweep of light across the card being written. */}
      {writing && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[rgb(204_255_0/0.06)] to-transparent"
          animate={{ x: ["0%", "400%"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <header className="relative flex items-start justify-between gap-3 mb-3 min-h-[3.25rem]">
        <div className="min-w-0">
          <p className="text-[12px] tabular text-[var(--color-ink-faint)]">{t("profile.sessionN", { n: index + 1 })}</p>
          <AnimatePresence mode="wait" initial={false}>
            {day ? (
              <motion.h3
                key={day.day}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={SPRING}
                className="text-[20px] font-[800] tracking-[-0.025em] [font-stretch:112%] leading-tight truncate"
              >
                {day.day}
              </motion.h3>
            ) : (
              <motion.span
                key="placeholder"
                exit={{ opacity: 0 }}
                className="mt-2 block h-4 w-24 rounded-full bg-[var(--color-line)]"
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {day?.focus && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[12.5px] text-[var(--color-ink-subtle)] truncate"
              >
                {day.focus}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {state === "done" && (
            <motion.span
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={SPRING}
              className="w-6 h-6 shrink-0 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <ul className="relative">
        {day?.exercises.map((exercise, i) => (
          <ExerciseLine key={`${exercise.name}-${i}`} exercise={exercise} />
        ))}
        {state !== "done" &&
          Array.from({ length: Math.min(pending, 3) }, (_, i) => (
            <li
              key={`ghost-${i}`}
              aria-hidden="true"
              className="flex items-center gap-3 py-2.5 border-b border-[var(--color-line)] last:border-0"
              style={{ opacity: 0.5 - i * 0.15 }}
            >
              <span className="h-2.5 rounded-full bg-[var(--color-line)]" style={{ width: `${55 - i * 10}%` }} />
              {writing && i === 0 && (
                <span className="w-px h-4 bg-[var(--color-accent)] animate-[caret-blink_0.9s_steps(1)_infinite]" />
              )}
            </li>
          ))}
      </ul>
    </motion.article>
  );
}

// ── Overlay ──────────────────────────────────────────────────────────────────

function statusLine(t: TFunction, generation: GenerationState, written: number, total: number) {
  if (generation.status === "done") return t("live.done");
  if (generation.status === "error") return generation.message;
  if (generation.status !== "streaming") return "";
  if (generation.restarts > 0 && !generation.partial) return t("live.retrying");
  if (!generation.partial || written === 0) return t("live.analysing");
  return t("live.writing", { n: Math.min(written, total), total });
}

/**
 * Full-screen view of a plan being written. It mirrors the stream exactly:
 * sessions appear when the model starts them, exercises when they are
 * complete, sets and RPE as soon as they are known. Nothing here is a
 * timed animation pretending to be progress.
 */
export default function LiveBuild() {
  const { t } = useTranslation();
  const { generation, profile, generatePlan, cancelGeneration, dismissGeneration } = useAuth();
  const open = generation.status !== "idle";

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Let the finished week sit on screen for a beat, then reveal the plan.
  useEffect(() => {
    if (generation.status !== "done") return;
    const id = window.setTimeout(dismissGeneration, 1200);
    return () => window.clearTimeout(id);
  }, [generation.status, dismissGeneration]);

  const partial =
    generation.status === "streaming"
      ? generation.partial
      : generation.status === "done"
        ? {
            overview: generation.plan.plan.overview,
            weeklySchedule: generation.plan.plan.weeklySchedule,
          }
        : null;
  const days = partial?.weeklySchedule ?? [];
  const total = Math.max(profile?.daysPerWeek ?? days.length, days.length, 1);
  const perDay = expectedExercises(profile?.sessionLength ?? 60);
  const finished = generation.status === "done";

  const writtenExercises = days.reduce((n, d) => n + d.exercises.length, 0);
  const progress = finished ? 1 : Math.min(0.97, writtenExercises / (total * perDay));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="live-build"
          role="dialog"
          aria-modal="true"
          aria-labelledby="live-build-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: DURATION.slow } }}
          className="fixed inset-0 z-[90] bg-[var(--color-bg)]/[0.97] backdrop-blur-xl overflow-y-auto"
        >
          <div aria-hidden="true" className="absolute inset-0 bg-grid pointer-events-none" />

          <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-16">
            {/* Progress */}
            <div className="h-1 rounded-full bg-[var(--color-line)] overflow-hidden mb-10">
              <motion.div
                className="h-full rounded-full bg-[var(--color-accent)] origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: progress }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
              />
            </div>

            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  {generation.status === "streaming" && generation.demo && (
                    <span className="h-6 px-2.5 inline-flex items-center rounded-full border border-[var(--color-line-strong)] text-[12px] text-[var(--color-ink-muted)]">
                      {t("live.demo")}
                    </span>
                  )}
                  <p
                    aria-live="polite"
                    className={`text-[14px] ${
                      generation.status === "error"
                        ? "text-[var(--color-danger)]"
                        : "text-[var(--color-ink-subtle)]"
                    }`}
                  >
                    {statusLine(t, generation, days.length, total)}
                  </p>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h1
                    key={finished ? "done" : "writing"}
                    id="live-build-title"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: DURATION.base, ease: EASE_OUT }}
                    className="type-display text-[clamp(2.25rem,5.5vw,4rem)]"
                  >
                    {finished ? t("live.titleDone") : t("live.titleWriting")}
                  </motion.h1>
                </AnimatePresence>
                {partial?.overview.goal && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 text-[15px] text-[var(--color-ink-muted)]"
                  >
                    {partial.overview.split
                      ? t("live.goalSplit", { goal: partial.overview.goal, split: partial.overview.split.toLowerCase() })
                      : partial.overview.goal}
                  </motion.p>
                )}
              </div>

              {generation.status === "streaming" && (
                <Button variant="ghost" onClick={cancelGeneration} className="self-start sm:self-auto">
                  <X className="w-4 h-4" aria-hidden="true" />
                  {t("common.cancel")}
                </Button>
              )}
            </header>

            {generation.status === "error" ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-lg rounded-[18px] border border-[var(--color-danger)]/25 bg-[var(--color-danger)]/[0.06] p-6"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 mt-0.5 shrink-0 text-[var(--color-danger)]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">{t("live.errorTitle")}</p>
                    <p className="mt-1 text-[14px] text-[var(--color-ink-subtle)]">
                      {t("live.errorText")}
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <Button onClick={() => void generatePlan()}>
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    {t("common.retry")}
                  </Button>
                  <Button variant="secondary" onClick={dismissGeneration}>
                    {t("common.close")}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: total }, (_, i) => {
                  const day = days[i];
                  const state: CardState = finished || i < days.length - 1
                    ? day ? "done" : "waiting"
                    : i === days.length - 1
                      ? "writing"
                      : "waiting";
                  return (
                    <SessionCard key={i} index={i} day={day} state={state} expected={perDay} />
                  );
                })}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
