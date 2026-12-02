import { HeartHandshake, Lightbulb, UserRound, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LogoMark } from "../componentes/ui/Logo";
import { Reveal, RevealItem } from "../componentes/ui/Reveal";
import { PUBLISHER } from "../lib/legal";

const ICONS: LucideIcon[] = [Lightbulb, HeartHandshake, UserRound];

export default function About() {
  const { t } = useTranslation();
  // Nested strings are interpolated too: {{name}} and {{email}} get filled in.
  const sections = t("about.sections", { returnObjects: true, name: PUBLISHER.name, email: PUBLISHER.email });

  return (
    <div className="relative min-h-[100dvh] pt-28 sm:pt-32 pb-24 px-5 sm:px-8 overflow-x-clip">
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-40 w-[560px] h-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(204_255_0/0.12),transparent)] blur-2xl pointer-events-none animate-[float_9s_ease-in-out_infinite]"
      />
      <div className="relative max-w-4xl mx-auto">
        <Reveal className="mb-16">
          <RevealItem>
            <LogoMark className="w-14 h-14 mb-8 transition-transform duration-500 hover:rotate-[-12deg] hover:scale-110" />
          </RevealItem>
          <RevealItem as="h1" className="type-display text-[clamp(2.25rem,5.5vw,3.75rem)]">
            {t("about.title")}
          </RevealItem>
          <RevealItem as="p" className="mt-6 text-[clamp(1.15rem,2.2vw,1.4rem)] leading-[1.5] text-[var(--color-ink-muted)] max-w-[40ch]">
            {t("about.intro")}
          </RevealItem>
        </Reveal>

        <Reveal className="grid gap-4" stagger={0.1}>
          {sections.map((section, i) => {
            const Icon = ICONS[i] ?? Lightbulb;
            return (
              <RevealItem
                key={section.title}
                className="group grid sm:grid-cols-[3.5rem_1fr] gap-5 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[var(--color-accent)]/40"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--color-accent-soft)] flex items-center justify-center transition-transform duration-500 group-hover:rotate-[-10deg] group-hover:scale-110">
                  <Icon className="w-6 h-6 text-[var(--color-accent-fg)]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[20px] font-[800] tracking-[-0.02em] [font-stretch:110%]">{section.title}</h2>
                  <p className="mt-2 text-[15.5px] text-[var(--color-ink-subtle)] leading-relaxed max-w-[62ch]">
                    {section.text}
                  </p>
                </div>
              </RevealItem>
            );
          })}
        </Reveal>
      </div>
    </div>
  );
}
