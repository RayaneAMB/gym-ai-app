import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, ClipboardList, PenLine, ShieldCheck, SlidersHorizontal, Sparkles, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "../componentes/ui/Button";
import { Reveal, RevealItem } from "../componentes/ui/Reveal";
import { useAuth } from "../hooks/useAuth";

const STEP_ICONS: LucideIcon[] = [ClipboardList, Sparkles, PenLine, ShieldCheck, SlidersHorizontal];

/**
 * The journey from answers to program, as a vertical timeline. The line fills
 * as you scroll, so the page reads like the process it describes.
 */
export default function HowItWorks() {
  const { t } = useTranslation();
  const { user, plan } = useAuth();
  const steps = t("howItWorks.steps", { returnObjects: true });
  const glossary = t("howItWorks.glossary", { returnObjects: true });

  const timeline = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: timeline, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const cta = !user
    ? { to: "/auth/sign-up", state: { from: "/onboarding" }, label: t("howItWorks.cta") }
    : plan
      ? { to: "/profile", state: undefined, label: t("home.ctaSeePlan") }
      : { to: "/onboarding", state: undefined, label: t("howItWorks.cta") };

  return (
    <div className="relative min-h-[100dvh] pt-28 sm:pt-32 pb-24 px-5 sm:px-8">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[420px] bg-grid pointer-events-none" />
      <div className="relative max-w-4xl mx-auto">
        <Reveal className="mb-16 max-w-2xl">
          <RevealItem as="h1" className="type-display text-[clamp(2.25rem,5.5vw,3.75rem)]">
            {t("howItWorks.title")}
          </RevealItem>
          <RevealItem as="p" className="mt-5 text-[17px] text-[var(--color-ink-muted)] leading-relaxed">
            {t("howItWorks.intro")}
          </RevealItem>
        </Reveal>

        <ol ref={timeline} className="relative">
          {/* Track and its scroll-driven fill. */}
          <span aria-hidden="true" className="absolute left-[23px] top-2 bottom-2 w-px bg-[var(--color-line)]" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: fill }}
            className="absolute left-[23px] top-2 bottom-2 w-px origin-top bg-[var(--color-accent)]"
          />

          {steps.map((step, i) => {
            const Icon = STEP_ICONS[i] ?? Sparkles;
            return (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="group relative grid grid-cols-[48px_1fr] gap-5 pb-12 last:pb-0"
              >
                <span className="relative z-10 w-12 h-12 rounded-2xl border border-[var(--color-line-strong)] bg-[var(--color-surface)] flex items-center justify-center transition-all duration-300 group-hover:bg-[var(--color-accent)] group-hover:border-transparent group-hover:scale-110 group-hover:-rotate-6">
                  <Icon className="w-5 h-5 text-[var(--color-accent-fg)] transition-colors group-hover:text-[var(--color-accent-ink)]" aria-hidden="true" />
                </span>
                <div className="pt-1.5">
                  <p className="text-[12.5px] tabular text-[var(--color-ink-faint)] mb-1">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="text-[20px] font-[800] tracking-[-0.02em] [font-stretch:110%]">{step.title}</h2>
                  <p className="mt-2 text-[15px] text-[var(--color-ink-subtle)] leading-relaxed max-w-[60ch]">{step.text}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>

        <section className="mt-24">
          <Reveal>
            <RevealItem as="h2" className="text-[clamp(1.5rem,3vw,2rem)] font-[800] tracking-[-0.03em] [font-stretch:112%] mb-8">
              {t("howItWorks.glossaryTitle")}
            </RevealItem>
          </Reveal>
          <Reveal className="grid sm:grid-cols-2 gap-3" stagger={0.06}>
            {glossary.map((entry) => (
              <RevealItem
                key={entry.term}
                className="rounded-[var(--radius-panel)] border border-[var(--color-line)] bg-[var(--color-surface)] p-5 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[var(--color-accent)]/40"
              >
                <p className="font-semibold text-[var(--color-ink)]">{entry.term}</p>
                <p className="mt-1.5 text-[14.5px] text-[var(--color-ink-subtle)] leading-relaxed">{entry.text}</p>
              </RevealItem>
            ))}
          </Reveal>
        </section>

        <Reveal className="mt-16">
          <RevealItem>
            <ButtonLink to={cta.to} state={cta.state} size="lg" className="group">
              {cta.label}
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </ButtonLink>
          </RevealItem>
        </Reveal>
      </div>
    </div>
  );
}
