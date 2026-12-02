import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CalendarDays,
  Info,
  LayoutGrid,
  Repeat,
  SlidersHorizontal,
  Target,
  TrendingUp,
  X,
} from "lucide-react";

import { SafeNavigate } from "../componentes/layout/SafeNavigate";
import { useAuth } from "../hooks/useAuth";
import type { DaySchedule, Exercise, TrainingProfile } from "../types";
import { DEFAULT_PROFILE } from "../lib/labels";
import { DURATION, EASE_OUT, SPRING, rise, slide, stagger } from "../lib/motion";
import { LoadingScreen, Spinner } from "../componentes/ui/LoadingScreen";
import { Button } from "../componentes/ui/Button";
import RecalibrateDrawer from "../componentes/plan/RecalibrateDrawer";
import { useTranslation } from "react-i18next";

import { dateLocale } from "../i18n";
import { errorMessage } from "../lib/errors";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(dateLocale(), {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function rpeColor(rpe: number) {
  if (rpe >= 9) return "var(--color-danger)";
  if (rpe >= 8) return "var(--color-warn)";
  return "var(--color-accent)";
}

/** "3-4" → 3. Used only for the session's approximate set count. */
function leadingNumber(value: string) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : 0;
}

// ── Exercise row ─────────────────────────────────────────────────────────────

function ExerciseRow({ exercise, index }: { exercise: Exercise; index: number }) {
  const { t } = useTranslation();
  const color = rpeColor(exercise.rpe);
  return (
    <motion.li
      variants={rise}
      className="group relative grid grid-cols-[2rem_1fr] sm:grid-cols-[2.5rem_1fr_auto] gap-x-3 sm:gap-x-6 gap-y-3 py-5 -mx-5 px-5 sm:-mx-7 sm:px-7 border-b border-[var(--color-line)] last:border-0 transition-colors duration-200 hover:bg-[rgb(var(--overlay)/0.025)] before:absolute before:left-0 before:top-3 before:bottom-3 before:w-[3px] before:rounded-full before:bg-[var(--color-accent)] before:scale-y-0 before:transition-transform before:duration-300 hover:before:scale-y-100"
    >
      <span className="pt-0.5 text-[13px] font-semibold tabular text-[var(--color-ink-faint)]">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="min-w-0">
        <p className="font-semibold text-[15px] text-[var(--color-ink)] leading-snug">
          {exercise.name}
        </p>
        {exercise.notes && (
          <p className="mt-1 text-[13.5px] text-[var(--color-ink-subtle)] leading-relaxed">
            {exercise.notes}
          </p>
        )}
        {exercise.alternatives?.length ? (
          <p className="mt-2 text-[12.5px] text-[var(--color-ink-faint)] leading-relaxed">
            {t("profile.alternatives", { list: exercise.alternatives.join(", ") })}
          </p>
        ) : null}
      </div>

      <dl className="col-start-2 sm:col-start-3 grid grid-cols-[3rem_3.75rem_4.5rem_3.5rem] gap-x-3 sm:pt-0.5">
        <div>
          <dt className="text-[11.5px] text-[var(--color-ink-faint)]">{t("profile.sets")}</dt>
          <dd className="text-[15px] font-semibold tabular text-[var(--color-ink)]">
            {exercise.sets}
          </dd>
        </div>
        <div>
          <dt className="text-[11.5px] text-[var(--color-ink-faint)]">{t("profile.reps")}</dt>
          <dd className="text-[15px] font-semibold tabular text-[var(--color-ink)]">
            {exercise.reps}
          </dd>
        </div>
        <div>
          <dt className="text-[11.5px] text-[var(--color-ink-faint)]">{t("profile.rest")}</dt>
          <dd className="text-[15px] font-semibold tabular text-[var(--color-ink-muted)] whitespace-nowrap">
            {exercise.rest}
          </dd>
        </div>
        <div>
          <dt className="text-[11.5px] text-[var(--color-ink-faint)]">{t("profile.rpe")}</dt>
          <dd className="flex items-center gap-2">
            <span className="text-[15px] font-semibold tabular" style={{ color }}>
              {exercise.rpe}
            </span>
            <span
              aria-hidden="true"
              className="relative h-1 w-6 rounded-full bg-[var(--color-line-strong)] overflow-hidden"
            >
              <motion.span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: color }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(exercise.rpe, 10) * 10}%` }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.15 + index * 0.04 }}
              />
            </span>
          </dd>
        </div>
      </dl>
    </motion.li>
  );
}

// ── Week tabs ────────────────────────────────────────────────────────────────

function DayTabs({
  days,
  active,
  onSelect,
}: {
  days: DaySchedule[];
  active: number;
  onSelect: (index: number) => void;
}) {
  const { t } = useTranslation();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (active + delta + days.length) % days.length;
    onSelect(next);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={t("profile.tabsAria")}
      onKeyDown={onKeyDown}
      className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 pb-1"
    >
      {days.map((day, i) => {
        const isActive = i === active;
        return (
          <button
            key={`${day.day}-${i}`}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`day-tab-${i}`}
            aria-selected={isActive}
            aria-controls="day-panel"
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelect(i)}
            className={`relative shrink-0 min-w-[9.5rem] max-w-[14rem] text-left px-4 py-3 rounded-[12px] transition-colors duration-200 ${
              isActive ? "" : "hover:bg-[rgb(var(--overlay)/0.03)]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="day-tab-active"
                transition={SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-[12px] bg-[var(--color-surface-raised)] border border-[var(--color-line-strong)]"
              />
            )}
            <span className="relative flex items-center gap-2 text-[12px] tabular text-[var(--color-ink-faint)]">
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 ${
                  isActive ? "bg-[var(--color-accent)]" : "bg-[var(--color-line-strong)]"
                }`}
              />
              {t("profile.sessionN", { n: i + 1 })}
            </span>
            <span
              className={`relative block mt-1 text-[15px] font-semibold truncate transition-colors ${
                isActive ? "text-[var(--color-ink)]" : "text-[var(--color-ink-subtle)]"
              }`}
            >
              {day.day}
            </span>
            <span className="relative block text-[12.5px] text-[var(--color-ink-faint)] truncate">
              {day.focus}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Profile() {
  const { t } = useTranslation();
  const { plan, profile, isDataLoading, error, clearError, saveProfile, generatePlan } = useAuth();

  const [showDrawer, setShowDrawer] = useState(false);
  const [[activeDay, direction], setDayState] = useState<[number, number]>([0, 1]);
  const [saveError, setSaveError] = useState<string | null>(null);

  // The plan arrives after the session does. Redirecting on `!plan` before the
  // fetch settled is what used to bounce returning athletes into onboarding.
  if (isDataLoading && !plan) return <LoadingScreen message={t("profile.loading")} />;
  if (!plan) return <SafeNavigate to="/onboarding" replace />;

  async function handleRecalibrate(next: TrainingProfile) {
    setShowDrawer(false);
    setSaveError(null);
    try {
      await saveProfile(next);
    } catch (err) {
      setSaveError(errorMessage(err, "SAVE_FAILED"));
      return;
    }
    if (await generatePlan()) setDayState([0, 1]);
  }

  const bannerError = saveError ?? error;
  const dismissBanner = () => {
    setSaveError(null);
    clearError();
  };

  function selectDay(index: number) {
    if (index === activeDay) return;
    setDayState([index, index > activeDay ? 1 : -1]);
  }

  const { overview, weeklySchedule, progression } = plan.plan;
  const dayIndex = Math.min(activeDay, Math.max(weeklySchedule.length - 1, 0));
  const day = weeklySchedule[dayIndex];
  const totalSets = day ? day.exercises.reduce((sum, e) => sum + leadingNumber(e.sets), 0) : 0;

  const summary = [
    { label: t("profile.summary.goal"), value: overview.goal, icon: Target },
    { label: t("profile.summary.frequency"), value: overview.frequency, icon: CalendarDays },
    { label: t("profile.summary.split"), value: overview.split, icon: LayoutGrid },
    { label: t("profile.summary.sessions"), value: t("profile.summary.sessionsValue", { count: weeklySchedule.length }), icon: Repeat },
  ];

  return (
    <div className="relative min-h-[100dvh] pb-24">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_60%_80%_at_70%_-20%,rgb(204_255_0/0.07),transparent_70%)] pointer-events-none"
      />

      <motion.div
        variants={stagger(0.07)}
        initial="hidden"
        animate="show"
        className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32"
      >
        {/* Header */}
        <motion.header
          variants={rise}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10"
        >
          <div>
            <p className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--color-ink-subtle)] mb-3 tabular">
              {t("profile.version", { version: plan.version, date: formatDate(plan.created_at) })}
              {plan.model === "demo" && (
                <span
                  title={t("profile.demoTitle")}
                  className="h-6 px-2.5 inline-flex items-center rounded-full border border-[var(--color-line-strong)] text-[12px] text-[var(--color-ink-muted)]"
                >
                  {t("profile.demoBadge")}
                </span>
              )}
            </p>
            <h1 className="type-display text-[clamp(2.5rem,6vw,4.25rem)]">{t("profile.title")}</h1>
          </div>
          <Button variant="secondary" onClick={() => setShowDrawer(true)} className="self-start sm:self-auto">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            {t("profile.adjust")}
          </Button>
        </motion.header>

        <AnimatePresence>
          {bannerError && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: DURATION.base, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="mb-8 flex items-start gap-3 px-4 py-3 rounded-[12px] bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/25 text-[var(--color-danger)] text-[14px]">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="flex-1">{bannerError}</span>
                <button
                  onClick={dismissBanner}
                  aria-label={t("profile.dismiss")}
                  className="-m-1 p-1 rounded-md hover:bg-[rgb(var(--overlay)/0.05)]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Summary */}
        <motion.dl
          variants={rise}
          className="grid grid-cols-2 lg:grid-cols-4 rounded-[var(--radius-panel)] border border-[var(--color-line)] bg-[var(--color-surface)] mb-6 overflow-hidden"
        >
          {summary.map((item, i) => (
            <motion.div
              key={item.label}
              whileHover={{ y: -2 }}
              className={`group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-[rgb(var(--overlay)/0.03)] border-[var(--color-line)] ${i % 2 === 1 ? "border-l" : ""} ${
                i >= 2 ? "border-t lg:border-t-0" : ""
              } ${i === 2 ? "lg:border-l" : ""}`}
            >
              <motion.span
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.25 + i * 0.07 }}
                className="mt-0.5 w-8 h-8 shrink-0 rounded-[10px] bg-[var(--color-accent-soft)] flex items-center justify-center transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110"
              >
                <item.icon className="w-4 h-4 text-[var(--color-accent-fg)]" aria-hidden="true" />
              </motion.span>
              <div className="min-w-0">
                <dt className="text-[12.5px] text-[var(--color-ink-subtle)] mb-1">{item.label}</dt>
                <dd className="text-[15px] font-semibold leading-snug line-clamp-2">{item.value}</dd>
              </div>
            </motion.div>
          ))}
        </motion.dl>

        {overview.notes && (
          <motion.aside
            variants={rise}
            className="flex gap-3 px-5 py-4 mb-14 rounded-[var(--radius-panel)] bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/15"
          >
            <Info className="w-4 h-4 mt-1 shrink-0 text-[var(--color-accent-fg)]" aria-hidden="true" />
            <p className="text-[14.5px] text-[var(--color-ink-muted)] leading-relaxed">
              {overview.notes}
            </p>
          </motion.aside>
        )}

        {/* Week */}
        <motion.section variants={rise} aria-labelledby="week-title">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2
              id="week-title"
              className="text-[22px] font-[800] tracking-[-0.02em] [font-stretch:112%]"
            >
              {t("profile.week")}
            </h2>
            <p className="hidden sm:block text-[13px] text-[var(--color-ink-faint)]">
              {t("profile.arrowsHint")}
            </p>
          </div>

          <DayTabs days={weeklySchedule} active={dayIndex} onSelect={selectDay} />

          {day && (
            <div
              id="day-panel"
              role="tabpanel"
              aria-labelledby={`day-tab-${dayIndex}`}
              className="mt-3 rounded-[var(--radius-panel)] border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden"
            >
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={dayIndex}
                  custom={direction}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-5 sm:px-7 pt-6 pb-5 border-b border-[var(--color-line)]">
                    <div>
                      <h3 className="text-[24px] font-[800] tracking-[-0.025em] [font-stretch:112%] leading-tight">
                        {day.day}
                      </h3>
                      <p className="mt-1 text-[14px] text-[var(--color-ink-subtle)]">{day.focus}</p>
                    </div>
                    <p className="text-[13px] text-[var(--color-ink-faint)] tabular">
                      {t("profile.exercises", { count: day.exercises.length })}
                      {totalSets > 0 && t("profile.approxSets", { count: totalSets })}
                    </p>
                  </div>

                  <motion.ol
                    variants={stagger(0.04, 0.05)}
                    initial="hidden"
                    animate="show"
                    className="px-5 sm:px-7"
                  >
                    {day.exercises.map((exercise, i) => (
                      <ExerciseRow key={`${exercise.name}-${i}`} exercise={exercise} index={i} />
                    ))}
                  </motion.ol>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </motion.section>

        {progression && (
          <motion.section
            variants={rise}
            aria-labelledby="progression-title"
            className="mt-14 grid md:grid-cols-[16rem_1fr] gap-4 md:gap-10 pt-10 border-t border-[var(--color-line)]"
          >
            <h2
              id="progression-title"
              className="flex items-center gap-2.5 text-[18px] font-[800] tracking-[-0.02em] [font-stretch:110%]"
            >
              <TrendingUp className="w-5 h-5 text-[var(--color-accent-fg)]" aria-hidden="true" />
              {t("profile.progression")}
            </h2>
            <p className="text-[15px] text-[var(--color-ink-muted)] leading-[1.7] max-w-[65ch]">
              {progression}
            </p>
          </motion.section>
        )}

        {isDataLoading && (
          <div className="mt-8 flex justify-center">
            <Spinner />
          </div>
        )}
      </motion.div>

      <RecalibrateDrawer
        open={showDrawer}
        profile={profile ?? DEFAULT_PROFILE}
        onClose={() => setShowDrawer(false)}
        onSubmit={handleRecalibrate}
      />
    </div>
  );
}
