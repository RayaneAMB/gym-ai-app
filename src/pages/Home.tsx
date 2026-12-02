import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { ButtonLink } from "../componentes/ui/Button";
import { LoadingScreen } from "../componentes/ui/LoadingScreen";
import { Logo } from "../componentes/ui/Logo";
import SessionPreview from "../componentes/home/SessionPreview";
import { useAuth } from "../hooks/useAuth";
import { rise, stagger } from "../lib/motion";

/** Each answer you give, and what it changes in the plan. */
const INPUTS = [
  {
    input: "Votre objectif",
    effect:
      "Fixe les plages de répétitions, le volume hebdomadaire et le choix des exercices principaux.",
  },
  {
    input: "Votre niveau",
    effect:
      "Règle la complexité des mouvements, l'intensité de départ et le rythme de progression.",
  },
  {
    input: "Vos jours et votre temps",
    effect:
      "Déterminent la répartition de la semaine et le nombre d'exercices qui tiennent dans chaque séance.",
  },
  {
    input: "Votre matériel",
    effect: "Seuls les exercices réalisables avec ce que vous avez sont proposés.",
  },
  {
    input: "Vos blessures",
    effect: "Les mouvements à risque sont écartés, avec une alternative pour chacun.",
  },
];

const STEPS = [
  {
    title: "Répondez à quelques questions",
    text: "Objectif, niveau, planning, matériel. Moins de deux minutes.",
  },
  {
    title: "Recevez votre programme",
    text: "Séances, séries, répétitions, repos et RPE, prêts à suivre dès aujourd'hui.",
  },
  {
    title: "Ajustez quand votre vie change",
    text: "Nouveau planning, nouvelle salle, nouvel objectif : recalibrez en un clic.",
  },
];

export default function Home() {
  const { user, isAuthLoading } = useAuth();

  if (isAuthLoading) return <LoadingScreen />;
  if (user) return <Navigate to="/profile" replace />;

  return (
    <div className="overflow-x-clip">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative pt-32 sm:pt-36 pb-24 px-5 sm:px-8">
        <div aria-hidden="true" className="absolute inset-0 bg-grid pointer-events-none" />

        <div className="relative max-w-6xl mx-auto grid xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] gap-16 items-center">
          <motion.div variants={stagger(0.08)} initial="hidden" animate="show">
            <motion.h1
              variants={rise}
              className="type-display text-[clamp(2.4rem,6.2vw,4.6rem)] text-[var(--color-ink)]"
            >
              Un programme écrit pour vous, pas pour tout le monde.
            </motion.h1>

            <motion.p
              variants={rise}
              className="mt-7 max-w-[34rem] text-[17px] leading-[1.65] text-[var(--color-ink-muted)]"
            >
              Indiquez votre objectif, votre niveau, votre matériel et le temps dont vous
              disposez. GymAI rédige un programme complet que vous pouvez suivre dès votre
              prochaine séance, et ajuster quand vos contraintes changent.
            </motion.p>

            <motion.div variants={rise} className="mt-9 flex flex-col sm:flex-row gap-3">
              <ButtonLink to="/onboarding" size="lg" className="group">
                Créer mon programme
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </ButtonLink>
              <ButtonLink to="/auth/sign-in" variant="secondary" size="lg">
                J'ai déjà un compte
              </ButtonLink>
            </motion.div>

            <motion.p variants={rise} className="mt-5 text-[13px] text-[var(--color-ink-faint)]">
              Gratuit. Votre programme est prêt en moins d'une minute.
            </motion.p>
          </motion.div>

          <SessionPreview />
        </div>
      </section>

      {/* ── What the plan accounts for ─────────────────────────────────── */}
      <section className="px-5 sm:px-8 py-24 border-t border-[var(--color-line)]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-20">
          <div>
            <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-[800] leading-[1.05] tracking-[-0.03em] [font-stretch:115%]">
              Chaque réponse change le programme.
            </h2>
            <p className="mt-4 text-[15px] text-[var(--color-ink-subtle)] max-w-sm leading-relaxed">
              Pas de modèle générique rempli à la va-vite : ce que vous indiquez décide
              directement de ce que vous ferez à la salle.
            </p>
          </div>

          <dl className="border-t border-[var(--color-line)]">
            {INPUTS.map((row) => (
              <div
                key={row.input}
                className="grid sm:grid-cols-[13rem_1fr] gap-x-8 gap-y-1 py-5 border-b border-[var(--color-line)]"
              >
                <dt className="font-semibold text-[var(--color-ink)]">{row.input}</dt>
                <dd className="text-[15px] text-[var(--color-ink-subtle)] leading-relaxed">
                  {row.effect}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────────────────── */}
      <section className="px-5 sm:px-8 py-24 border-t border-[var(--color-line)]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-[800] leading-[1.05] tracking-[-0.03em] [font-stretch:115%] mb-14">
            Trois étapes, puis vous vous entraînez.
          </h2>

          <ol className="grid md:grid-cols-3 gap-10 md:gap-8">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative">
                <div className="flex items-center gap-4 mb-6">
                  <span className="w-10 h-10 shrink-0 rounded-full border border-[var(--color-line-strong)] flex items-center justify-center text-sm font-semibold tabular text-[var(--color-ink)]">
                    {i + 1}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span aria-hidden="true" className="hidden md:block h-px flex-1 bg-[var(--color-line)]" />
                  )}
                </div>
                <h3 className="text-lg font-semibold mb-2 tracking-[-0.01em]">{step.title}</h3>
                <p className="text-[15px] text-[var(--color-ink-subtle)] leading-relaxed max-w-xs">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Closing call to action ─────────────────────────────────────── */}
      <section className="px-5 sm:px-8 pb-24">
        <div className="relative max-w-6xl mx-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden px-8 py-14 sm:px-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[radial-gradient(closest-side,rgb(204_255_0/0.16),transparent)]"
          />
          <div className="relative">
            <h2 className="type-display text-[clamp(2rem,4.5vw,3.25rem)]">
              Prêt pour la prochaine séance ?
            </h2>
            <p className="mt-4 text-[var(--color-ink-subtle)] max-w-md">
              Créez votre programme maintenant et commencez dès aujourd'hui.
            </p>
          </div>
          <ButtonLink to="/onboarding" size="lg" className="relative shrink-0 group">
            Créer mon programme
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </ButtonLink>
        </div>
      </section>

      <footer className="px-5 sm:px-8 py-10 border-t border-[var(--color-line)]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <Logo />
          <p className="text-[13px] text-[var(--color-ink-faint)] max-w-md sm:text-right leading-relaxed">
            Les programmes sont générés automatiquement et ne remplacent pas l'avis d'un
            professionnel de santé. En cas de douleur, arrêtez l'exercice.
          </p>
        </div>
      </footer>
    </div>
  );
}
