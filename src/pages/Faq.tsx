import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Reveal, RevealItem } from "../componentes/ui/Reveal";
import { PUBLISHER } from "../lib/legal";
import { EASE_OUT, SPRING } from "../lib/motion";

function Question({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className="border-b border-[var(--color-line)]">
      <h2>
        <button
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          className="group w-full flex items-center justify-between gap-6 py-5 text-left"
        >
          <span
            className={`text-[17px] font-semibold transition-colors ${
              open ? "text-[var(--color-ink)]" : "text-[var(--color-ink-muted)] group-hover:text-[var(--color-ink)]"
            }`}
          >
            {q}
          </span>
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={SPRING}
            className={`w-8 h-8 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
              open
                ? "bg-[var(--color-accent)] border-transparent text-[var(--color-accent-ink)]"
                : "border-[var(--color-line-strong)] text-[var(--color-ink-subtle)] group-hover:border-[var(--color-line-hover)]"
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </motion.span>
        </button>
      </h2>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <p className="pb-6 pr-14 text-[15px] text-[var(--color-ink-subtle)] leading-relaxed max-w-[68ch]">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Faq() {
  const { t } = useTranslation();
  const items = t("faq.items", { returnObjects: true });
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="relative min-h-[100dvh] pt-28 sm:pt-32 pb-24 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-20">
        <Reveal className="lg:sticky lg:top-32 self-start">
          <RevealItem as="h1" className="type-display text-[clamp(2.25rem,5.5vw,3.75rem)]">
            {t("faq.title")}
          </RevealItem>
          <RevealItem as="p" className="mt-5 text-[16px] text-[var(--color-ink-muted)] leading-relaxed max-w-sm">
            {t("faq.intro")}
          </RevealItem>
          <RevealItem className="mt-8">
            <a
              href={`mailto:${PUBLISHER.email}`}
              className="group inline-flex items-center gap-3 rounded-[14px] border border-[var(--color-line)] bg-[var(--color-surface)] pl-3 pr-5 py-3 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[var(--color-accent)]/50"
            >
              <span className="w-9 h-9 rounded-[10px] bg-[var(--color-accent-soft)] flex items-center justify-center transition-transform duration-300 group-hover:-rotate-12">
                <Mail className="w-4 h-4 text-[var(--color-accent-fg)]" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[13px] text-[var(--color-ink-subtle)]">{t("faq.contact")}</span>
                <span className="block text-[14.5px] font-semibold text-[var(--color-ink)]">{PUBLISHER.email}</span>
              </span>
            </a>
          </RevealItem>
        </Reveal>

        <Reveal className="border-t border-[var(--color-line)]" stagger={0.05}>
          {items.map((item, i) => (
            <RevealItem key={item.q}>
              <Question q={item.q} a={item.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </div>
  );
}
