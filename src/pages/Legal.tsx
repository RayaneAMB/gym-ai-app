import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";

import { Reveal, RevealItem } from "../componentes/ui/Reveal";
import { currentLanguage } from "../i18n";
import { LAST_UPDATED, LAST_UPDATED_EN } from "../lib/legal";
import { SPRING } from "../lib/motion";
import legalEn from "./legal/en";
import legalFr from "./legal/fr";
import { EmailLink, type LegalDoc } from "./legal/shared";
import { useTranslation } from "react-i18next";

export type { LegalDoc } from "./legal/shared";

// ── Page ─────────────────────────────────────────────────────────────────────

/** Highlights the section currently in view in the table of contents. */
/**
 * The section currently being read: the last one whose heading has passed the
 * top third of the screen. At the very bottom of the page the last section
 * wins, even if it is too short to ever scroll that far up.
 */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const list = key.split("|");
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) return setActive(list[list.length - 1]);
      const line = window.innerHeight * 0.3;
      let current = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [key]);

  return [active, setActive] as const;
}

export default function Legal({ doc }: { doc: LegalDoc }) {
  useTranslation(); // re-render when the language changes
  const bundle = currentLanguage() === "en" ? legalEn : legalFr;
  const { title, intro, sections } = bundle.docs[doc];
  const [active, setActive] = useActiveSection(sections.map((s) => s.id));

  return (
    <div className="relative min-h-[100dvh] pt-28 sm:pt-32 pb-24 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <Reveal className="max-w-3xl mb-14">
          <RevealItem as="p" className="text-[13px] text-[var(--color-ink-subtle)] mb-3">
            {bundle.updatedLabel} : {currentLanguage() === "en" ? LAST_UPDATED_EN : LAST_UPDATED}
          </RevealItem>
          <RevealItem as="h1" className="type-display text-[clamp(2.25rem,5.5vw,3.75rem)]">
            {title}
          </RevealItem>
          <RevealItem as="p" className="mt-4 text-[16px] text-[var(--color-ink-muted)] leading-relaxed">
            {intro}
          </RevealItem>
        </Reveal>

        <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)] gap-12">
          <nav aria-label={bundle.tocLabel} className="hidden lg:block">
            <ol className="sticky top-28 space-y-0.5">
              {sections.map((section) => {
                const isActive = section.id === active;
                return (
                  <li key={section.id} className="relative">
                    {isActive && (
                      <motion.span
                        layoutId="legal-toc"
                        transition={SPRING}
                        className="absolute inset-0 rounded-lg bg-[rgb(var(--overlay)/0.05)] border-l-2 border-[var(--color-accent)]"
                      />
                    )}
                    <a
                      href={`#${section.id}`}
                      onClick={() => setActive(section.id)}
                      className={`relative flex items-center gap-2.5 px-3 h-9 rounded-lg text-[13.5px] transition-colors ${
                        isActive ? "text-[var(--color-ink)] font-medium" : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
                      }`}
                    >
                      <section.icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{section.title}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="max-w-[68ch] text-[15px] leading-[1.75] text-[var(--color-ink-muted)]">
            {sections.map((section) => (
              <Reveal key={section.id}>
                <RevealItem>
                  <section id={section.id} className="scroll-mt-28 pb-10 mb-10 border-b border-[var(--color-line)] last:border-0">
                    <h2 className="group flex items-center gap-3 mb-4 text-[20px] font-[800] tracking-[-0.02em] [font-stretch:110%] text-[var(--color-ink)]">
                      <span className="w-9 h-9 rounded-[10px] bg-[var(--color-accent-soft)] flex items-center justify-center transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
                        <section.icon className="w-[18px] h-[18px] text-[var(--color-accent-fg)]" aria-hidden="true" />
                      </span>
                      {section.title}
                    </h2>
                    {section.body}
                  </section>
                </RevealItem>
              </Reveal>
            ))}

            <p className="flex items-center gap-2 text-[14px]">
              <Mail className="w-4 h-4 text-[var(--color-accent-fg)]" aria-hidden="true" />
              {bundle.questionLabel} <EmailLink />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
