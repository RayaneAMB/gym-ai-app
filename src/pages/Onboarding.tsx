import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import type { TrainingProfile } from "../types";
import {
  DAYS_OPTIONS,
  DEFAULT_PROFILE,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  SESSION_OPTIONS,
  SPLIT_OPTIONS,
  labelFor,
} from "../lib/labels";
import { DURATION, EASE_OUT, slide } from "../lib/motion";
import { GeneratingScreen, LoadingScreen } from "../componentes/ui/LoadingScreen";
import { Button } from "../componentes/ui/Button";
import { OptionCards, Segmented, TextArea } from "../componentes/ui/Choice";

const STEPS = [
  {
    title: "Quel est votre objectif ?",
    sub: "Tout le programme est construit autour de cette réponse.",
  },
  {
    title: "Votre niveau et votre planning",
    sub: "Pour régler l'intensité, la fréquence et la durée des séances.",
  },
  {
    title: "Votre matériel",
    sub: "Seuls les exercices réalisables avec ce que vous avez seront proposés.",
  },
  {
    title: "Dernière vérification",
    sub: "Signalez une blessure si besoin, puis vérifiez vos réponses.",
  },
];

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-3 text-[13px]">
        <span className="text-[var(--color-ink-subtle)] tabular">
          Étape {step + 1} sur {STEPS.length}
        </span>
      </div>
      <div
        className="grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        aria-label="Progression du questionnaire"
      >
        {STEPS.map((s, i) => (
          <div key={s.title} className="h-1 rounded-full bg-[var(--color-line)] overflow-hidden">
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
  const { profile, plan, isDataLoading, saveProfile, generatePlan, isGenerating } = useAuth();
  const navigate = useNavigate();

  const [[step, direction], setStepState] = useState<[number, number]>([0, 1]);
  const [error, setError] = useState<string | null>(null);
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
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setError(null);
    try {
      await saveProfile(form);
      await generatePlan();
      navigate("/profile", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Le programme n'a pas pu être créé. Vérifiez votre connexion et réessayez.",
      );
    }
  }

  if (isDataLoading && !profile && !plan) {
    return <LoadingScreen message="Chargement de votre profil…" />;
  }

  if (isGenerating) return <GeneratingScreen />;

  const isLastStep = step === STEPS.length - 1;

  const recap: { label: string; value: string; step: number }[] = [
    { label: "Objectif", value: labelFor.goal(form.goal), step: 0 },
    { label: "Niveau", value: labelFor.experience(form.experience), step: 1 },
    { label: "Fréquence", value: `${form.daysPerWeek} jours par semaine`, step: 1 },
    { label: "Durée", value: `${form.sessionLength} min par séance`, step: 1 },
    { label: "Matériel", value: labelFor.equipment(form.equipment), step: 2 },
    { label: "Organisation", value: labelFor.split(form.split), step: 2 },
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
                  legend="Objectif principal"
                  options={GOAL_OPTIONS}
                  value={form.goal}
                  onChange={(v) => update("goal", v)}
                />
              )}

              {step === 1 && (
                <>
                  <OptionCards
                    legend="Depuis combien de temps vous entraînez-vous ?"
                    options={EXPERIENCE_OPTIONS}
                    value={form.experience}
                    onChange={(v) => update("experience", v)}
                    columns={3}
                  />
                  <Segmented
                    legend="Séances par semaine"
                    options={DAYS_OPTIONS.map((o) => ({ ...o, label: o.value }))}
                    value={String(form.daysPerWeek)}
                    onChange={(v) => update("daysPerWeek", Number(v))}
                  />
                  <Segmented
                    legend="Durée d'une séance"
                    options={SESSION_OPTIONS}
                    value={String(form.sessionLength)}
                    onChange={(v) => update("sessionLength", Number(v))}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <OptionCards
                    legend="Matériel disponible"
                    options={EQUIPMENT_OPTIONS}
                    value={form.equipment}
                    onChange={(v) => update("equipment", v)}
                  />
                  <OptionCards
                    legend="Organisation de la semaine"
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
                    label="Blessures ou limitations"
                    optional
                    value={form.injuries ?? ""}
                    onChange={(v) => update("injuries", v || null)}
                    placeholder="Par exemple : douleur au genou droit, épaule gauche fragile"
                    hint="Visible uniquement par vous. Sert à écarter les exercices à risque."
                  />

                  <section aria-labelledby="recap-title">
                    <h2
                      id="recap-title"
                      className="text-[13px] font-medium text-[var(--color-ink-muted)] mb-2.5"
                    >
                      Vos réponses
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
                              className="h-8 px-2.5 rounded-lg text-[13px] text-[var(--color-ink-faint)] hover:text-[var(--color-accent)] hover:bg-white/[0.04] transition-colors"
                              aria-label={`Modifier : ${row.label}`}
                            >
                              Modifier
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
              Retour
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
                Créer mon programme
              </>
            ) : (
              <>
                Continuer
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
