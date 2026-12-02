import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  Dumbbell,
  Flame,
  Gauge,
  ShieldPlus,
  SlidersHorizontal,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import { ButtonLink } from "../componentes/ui/Button";
import { LoadingScreen } from "../componentes/ui/LoadingScreen";
import { Reveal, RevealItem, SplitWords } from "../componentes/ui/Reveal";
import SessionPreview from "../componentes/home/SessionPreview";
import { useAuth } from "../hooks/useAuth";
import { EASE_OUT } from "../lib/motion";
import { useTranslation } from "react-i18next";

/** Icons for each answer you give (text in i18n: home.inputs). */
const INPUT_ICONS: LucideIcon[] = [Target, Gauge, CalendarClock, Dumbbell, ShieldPlus];
const STEP_ICONS: LucideIcon[] = [ClipboardList, Sparkles, SlidersHorizontal];

/** Small cards drifting around the session preview: what a plan is made of. */
const BADGES: { icon: LucideIcon; className: string; delay: number }[] = [
  { icon: TrendingUp, className: "-left-10 top-24", delay: 1.4 },
  { icon: Flame, className: "-right-6 top-6", delay: 1.6 },
  { icon: Timer, className: "-right-10 bottom-16", delay: 1.8 },
];

function Marquee() {
  const { t } = useTranslation();
  const exercises = t("home.exercises", { returnObjects: true });
  const row = [...exercises, ...exercises];
  return (
    <div className="group relative overflow-hidden border-y border-[var(--color-line)] py-5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max gap-10 animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused]">
        {row.map((name, i) => (
          <span
            key={`${name}-${i}`}
            className="flex items-center gap-10 text-[clamp(1.25rem,2.4vw,1.75rem)] font-[800] tracking-[-0.02em] [font-stretch:112%] text-[var(--color-ink-faint)] hover:text-[var(--color-ink)] transition-colors whitespace-nowrap"
          >
            {name}
            <Dumbbell className="w-5 h-5 text-[var(--color-accent-fg)] -rotate-45" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const { user, plan, isAuthLoading } = useAuth();
  // The grid and halo drift slower than the page: a hint of depth.
  const { scrollY } = useScroll();
  const gridY = useTransform(scrollY, [0, 600], [0, 120]);
  const haloY = useTransform(scrollY, [0, 600], [0, -80]);

  if (isAuthLoading) return <LoadingScreen />;

  // Signed-in athletes can still browse the homepage; the main call to
  // action then leads to their program instead of to sign-up.
  const cta = !user
    ? { to: "/auth/sign-up", state: { from: "/onboarding" }, label: t("home.ctaCreate") }
    : plan
      ? { to: "/profile", state: undefined, label: t("home.ctaSeePlan") }
      : { to: "/onboarding", state: undefined, label: t("home.ctaCreate") };
  const inputs = t("home.inputs", { returnObjects: true });
  const steps = t("home.steps", { returnObjects: true });
  const badges = t("home.badges", { returnObjects: true });

  return (
    <div className="overflow-x-clip">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative pt-32 sm:pt-36 pb-24 px-5 sm:px-8">
        <motion.div aria-hidden="true" style={{ y: gridY }} className="absolute inset-0 bg-grid pointer-events-none" />
        <motion.div
          aria-hidden="true"
          style={{ y: haloY }}
          className="absolute -top-40 right-[-10%] w-[640px] h-[640px] rounded-full bg-[radial-gradient(closest-side,rgb(204_255_0/0.12),transparent)] blur-2xl pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto grid xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] gap-16 items-center">
          <div className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
              className="inline-flex max-w-full items-center gap-2 h-8 pl-1.5 pr-3 mb-7 rounded-full whitespace-nowrap text-[12px] sm:text-[13px] border border-[var(--color-line-strong)] bg-[var(--color-surface)]/70 backdrop-blur text-[var(--color-ink-muted)]"
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--color-accent)]">
                <Sparkles className="w-3 h-3 text-[var(--color-accent-ink)]" aria-hidden="true" />
              </span>
              {t("home.badge")}
            </motion.div>

            <h1 className="type-display text-[clamp(1.9rem,8.4vw,4.6rem)] text-[var(--color-ink)] min-w-0">
              <SplitWords key={t("home.title")} text={t("home.title")} delay={0.1} />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.6 }}
              className="mt-7 max-w-[34rem] text-[17px] leading-[1.65] text-[var(--color-ink-muted)]"
            >
              {t("home.intro")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.75 }}
              className="mt-9 flex flex-col sm:flex-row gap-3"
            >
              <ButtonLink to={cta.to} state={cta.state} size="lg" className="group">
                {cta.label}
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </ButtonLink>
              {!user && (
                <ButtonLink to="/auth/sign-in" variant="secondary" size="lg">
                  {t("home.haveAccount")}
                </ButtonLink>
              )}
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-5 text-[13px] text-[var(--color-ink-faint)]"
            >
              {user
                ? user.name
                  ? t("home.welcomeBack", { name: user.name })
                  : t("home.welcomeBackNoName")
                : t("home.free")}
            </motion.p>
          </div>

          <div className="relative">
            <SessionPreview />
            {BADGES.map((badge, i) => (
              <motion.div
                key={badge.className}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18, delay: badge.delay }}
                className={`hidden xl:block absolute z-10 ${badge.className}`}
              >
                <div
                  className="flex items-center gap-2 h-10 pl-2 pr-3.5 rounded-full border border-[var(--color-line-strong)] bg-[var(--color-surface-raised)]/90 backdrop-blur shadow-[0_16px_40px_-16px_rgb(0_0_0/0.5)] text-[13px] font-semibold animate-[float_5s_ease-in-out_infinite]"
                  style={{ animationDelay: `${badge.delay}s` }}
                >
                  <span className="w-6 h-6 rounded-full bg-[var(--color-accent-soft)] flex items-center justify-center">
                    <badge.icon className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" aria-hidden="true" />
                  </span>
                  {badges[i]}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Marquee />

      {/* ── What the plan accounts for ─────────────────────────────────── */}
      <section className="px-5 sm:px-8 py-24">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-20">
          <Reveal>
            <RevealItem as="h2" className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-[800] leading-[1.05] tracking-[-0.03em] [font-stretch:115%]">
              {t("home.inputsTitle")}
            </RevealItem>
            <RevealItem as="p" className="mt-4 text-[15px] text-[var(--color-ink-subtle)] max-w-sm leading-relaxed">
              {t("home.inputsIntro")}
            </RevealItem>
          </Reveal>

          <Reveal className="border-t border-[var(--color-line)]" stagger={0.07}>
            {inputs.map((row, i) => {
              const Icon = INPUT_ICONS[i];
              return (
              <RevealItem
                key={row.input}
                className="group grid grid-cols-[2.75rem_1fr] sm:grid-cols-[2.75rem_12rem_1fr] gap-x-5 gap-y-1 py-5 border-b border-[var(--color-line)] items-start"
              >
                <span className="row-span-2 sm:row-span-1 w-11 h-11 rounded-[12px] bg-[var(--color-surface)] border border-[var(--color-line)] flex items-center justify-center transition-all duration-300 group-hover:bg-[var(--color-accent)] group-hover:border-transparent group-hover:-rotate-6 group-hover:scale-110">
                  <Icon
                    className="w-5 h-5 text-[var(--color-accent-fg)] transition-colors duration-300 group-hover:text-[var(--color-accent-ink)]"
                    aria-hidden="true"
                  />
                </span>
                <span className="font-semibold text-[var(--color-ink)] pt-2.5">{row.input}</span>
                <span className="text-[15px] text-[var(--color-ink-subtle)] leading-relaxed sm:pt-2.5">{row.effect}</span>
              </RevealItem>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────────────────── */}
      <section className="px-5 sm:px-8 py-24 border-t border-[var(--color-line)]">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <RevealItem as="h2" className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-[800] leading-[1.05] tracking-[-0.03em] [font-stretch:115%] mb-14">
              {t("home.stepsTitle")}
            </RevealItem>
          </Reveal>

          <Reveal className="grid md:grid-cols-3 gap-10 md:gap-8" stagger={0.15}>
            {steps.map((step, i) => {
              const StepIcon = STEP_ICONS[i];
              return (
              <RevealItem key={step.title} className="group relative">
                <div className="flex items-center gap-4 mb-6">
                  <span className="relative w-12 h-12 shrink-0 rounded-2xl border border-[var(--color-line-strong)] bg-[var(--color-surface)] flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1">
                    <StepIcon className="w-5 h-5 text-[var(--color-accent-fg)] transition-transform duration-500 group-hover:rotate-[360deg]" aria-hidden="true" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-[12px] font-bold tabular flex items-center justify-center">
                      {i + 1}
                    </span>
                  </span>
                  {i < steps.length - 1 && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: EASE_OUT, delay: 0.3 + i * 0.2 }}
                      className="hidden md:block h-px flex-1 origin-left bg-gradient-to-r from-[var(--color-accent-fg)] to-[var(--color-line)]"
                    />
                  )}
                </div>
                <h3 className="text-lg font-semibold mb-2 tracking-[-0.01em]">{step.title}</h3>
                <p className="text-[15px] text-[var(--color-ink-subtle)] leading-relaxed max-w-xs">{step.text}</p>
              </RevealItem>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* ── Closing call to action ─────────────────────────────────────── */}
      <section className="px-5 sm:px-8 pb-24">
        <Reveal>
          <RevealItem className="relative max-w-6xl mx-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden px-8 py-14 sm:px-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[radial-gradient(closest-side,rgb(204_255_0/0.2),transparent)]"
            />
            <div className="relative">
              <h2 className="type-display text-[clamp(2rem,4.5vw,3.25rem)]">{t("home.ctaTitle")}</h2>
              <p className="mt-4 text-[var(--color-ink-subtle)] max-w-md">
                {t("home.ctaText")}
              </p>
            </div>
            <ButtonLink to={cta.to} state={cta.state} size="lg" className="relative shrink-0 group">
              {cta.label}
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </ButtonLink>
          </RevealItem>
        </Reveal>
      </section>

    </div>
  );
}
