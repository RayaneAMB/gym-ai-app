import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import type { TrainingProfile } from "../types";
import { useTranslation } from "react-i18next";

import { errorMessage } from "../lib/errors";
import { DEFAULT_PROFILE, useOptions } from "../lib/labels";
import { DURATION, EASE_OUT, slide } from "../lib/motion";
import { LoadingScreen } from "../componentes/ui/LoadingScreen";
import { Button } from "../componentes/ui/Button";
import { HealthConsent, OptionCards, Segmented, TextArea } from "../componentes/ui/Choice";

const STEP_COUNT = 4;

function ProgressBar({ step }: { step: number }) {
  const { t } = useTranslation();
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-3 text-[13px]">
        <span className="text-[var(--color-ink-subtle)] tabular">
          {t("onboarding.stepOf", { n: step + 1, total: STEP_COUNT })}
        </span>
      </div>
      <div
        className="grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEP_COUNT}
        aria-valuenow={step + 1}
        aria-label={t("onboarding.progressAria")}
      >
        {Array.from({ length: STEP_COUNT }, (_, i) => (
          <div key={i} className="h-1 rounded-full bg-[var(--color-line)] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-[var(--color-accent)] origin-left"
              initial={false}
              animate={{ scaleX: i <= step ? 1 : 0 }}
              transition={{ duration: DURATION.slow, ease: EASE_OUT }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Onboarding() {
  const { t } = useTranslation();
  const { GOAL_OPTIONS, EXPERIENCE_OPTIONS, DAYS_OPTIONS, SESSION_OPTIONS, EQUIPMENT_OPTIONS, SPLIT_OPTIONS, labelFor } =
    useOptions();
  const STEPS = t("onboarding.steps", { returnObjects: true });
  const { profile, plan, isDataLoading, saveProfile, generatePlan } = useAuth();
  const navigate = useNavigate();

  const [[step, direction], setStepState] = useState<[number, number]>([0, 1]);
  const [error, setError] = useState<string | null>(null);
  const [consentMissing, setConsentMissing] = useState(false);
  const [form, setForm] = useState<TrainingProfile>(profile ?? DEFAULT_PROFILE);

  // Someone editing an existing profile should start from what they saved, not
  // from the defaults. The profile arrives after the first render, so adopt it
  // during render rather than in an effect (React's "adjusting state when a
  // prop changes" pattern) — an effect here would render the defaults first.
  const [syncedProfile, setSyncedProfile] = useState(profile);
  if (profile && profile !== syncedProfile) {
    setSyncedProfile(profile);
    setForm(profile);
  }

  function goTo(next: number) {
    setStepState([next, next > step ? 1 : -1]);
  }

  function update<K extends keyof TrainingProfile>(key: K, value: TrainingProfile[K]) {
    if (key === "healthConsent" || key === "injuries") setConsentMissing(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setError(null);
    if (form.injuries && !form.healthConsent) {
      setConsentMissing(true);
      return;
    }
    try {
      await saveProfile(form);
    } catch (err) {
      setError(errorMessage(err, "SAVE_FAILED"));
      return;
    }
    // The live view takes over the screen while the plan is written, and
    // reports its own errors with a retry button.
    if (await generatePlan()) navigate("/profile", { replace: true });
  }

  if (isDataLoading && !profile && !plan) {
    return <LoadingScreen message={t("onboarding.loadingProfile")} />;
  }

  const isLastStep = step === STEPS.length - 1;

  const recap: { label: string; value: string; step: number }[] = [
    { label: t("onboarding.recap.goal"), value: labelFor.goal(form.goal), step: 0 },
    { label: t("onboarding.recap.level"), value: labelFor.experience(form.experience), step: 1 },
    { label: t("onboarding.recap.frequency"), value: t("onboarding.recap.frequencyValue", { count: form.daysPerWeek }), step: 1 },
    { label: t("onboarding.recap.duration"), value: t("onboarding.recap.durationValue", { count: form.sessionLength }), step: 1 },
    { label: t("onboarding.recap.equipment"), value: labelFor.equipment(form.equipment), step: 2 },
    { label: t("onboarding.recap.split"), value: labelFor.split(form.split), step: 2 },
  ];

  return (
    <div className="min-h-[100dvh] pt-28 pb-20 px-5 sm:px-8">
      <div className="max-w-xl mx-auto">
        <ProgressBar step={step} />

        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <header className="mb-8">
              <h1 className="text-[clamp(1.75rem,4.5vw,2.25rem)] font-[800] leading-[1.08] tracking-[-0.03em] [font-stretch:112%] text-[var(--color-ink)]">
                {STEPS[step].title}
              </h1>
              <p className="mt-2 text-[15px] text-[var(--color-ink-subtle)]">{STEPS[step].sub}</p>
            </header>

            <div className="space-y-7">
              {step === 0 && (
                <OptionCards
                  legend={t("onboarding.goal")}
                  options={GOAL_OPTIONS}
                  value={form.goal}
                  onChange={(v) => update("goal", v)}
                />
              )}

              {step === 1 && (
                <>
                  <OptionCards
                    legend={t("onboarding.experience")}
                    options={EXPERIENCE_OPTIONS}
                    value={form.experience}
                    onChange={(v) => update("experience", v)}
                    columns={3}
                  />
                  <Segmented
                    legend={t("onboarding.days")}
                    options={DAYS_OPTIONS}
                    value={String(form.daysPerWeek)}
                    onChange={(v) => update("daysPerWeek", Number(v))}
                  />
                  <Segmented
                    legend={t("onboarding.session")}
                    options={SESSION_OPTIONS}
                    value={String(form.sessionLength)}
                    onChange={(v) => update("sessionLength", Number(v))}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <OptionCards
                    legend={t("onboarding.equipment")}
                    options={EQUIPMENT_OPTIONS}
                    value={form.equipment}
                    onChange={(v) => update("equipment", v)}
                  />
                  <OptionCards
                    legend={t("onboarding.split")}
                    options={SPLIT_OPTIONS}
                    value={form.split}
                    onChange={(v) => update("split", v)}
                  />
                </>
              )}

              {step === 3 && (
                <>
                  <TextArea
                    id="injuries"
                    label={t("onboarding.injuries")}
                    optional
                    value={form.injuries ?? ""}
                    onChange={(v) => update("injuries", v || null)}
                    placeholder={t("onboarding.injuriesPlaceholder")}
                    hint={t("onboarding.injuriesHint")}
                  />
                  <div className="-mt-4">
                    <HealthConsent
                      show={Boolean(form.injuries)}
                      checked={form.healthConsent}
                      onChange={(v) => update("healthConsent", v)}
                      error={consentMissing}
                    />
                  </div>

                  <section aria-labelledby="recap-title">
                    <h2
                      id="recap-title"
                      className="text-[13px] font-medium text-[var(--color-ink-muted)] mb-2.5"
                    >
                      {t("onboarding.answers")}
                    </h2>
                    <dl className="rounded-[14px] border border-[var(--color-line)] bg-[var(--color-surface)] divide-y divide-[var(--color-line)]">
                      {recap.map((row) => (
                        <div
                          key={row.label}
                          className="group flex items-center justify-between gap-4 pl-4 pr-2 h-12 text-[14px]"
                        >
                          <dt className="text-[var(--color-ink-subtle)]">{row.label}</dt>
                          <dd className="flex items-center gap-1 min-w-0">
                            <span className="font-semibold text-[var(--color-ink)] truncate">
                              {row.value}
                            </span>
                            <button
                              type="button"
                              onClick={() => goTo(row.step)}
                              className="h-8 px-2.5 rounded-lg text-[13px] text-[var(--color-ink-faint)] hover:text-[var(--color-accent-fg)] hover:bg-[rgb(var(--overlay)/0.04)] transition-colors"
                              aria-label={t("onboarding.editAria", { label: row.label })}
                            >
                              {t("common.edit")}
                            </button>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 flex items-start gap-3 px-4 py-3 rounded-[12px] bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/25 text-[var(--color-danger)] text-[14px]"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 flex items-center gap-3">
          {step > 0 && (
            <Button variant="secondary" size="lg" onClick={() => goTo(step - 1)}>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t("common.back")}
            </Button>
          )}
          <Button
            size="lg"
            className="flex-1 group"
            onClick={() => (isLastStep ? submit() : goTo(step + 1))}
          >
            {isLastStep ? (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                {t("onboarding.create")}
              </>
            ) : (
              <>
                {t("common.continue")}
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
