import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DURATION, EASE_OUT, SPRING } from "../../lib/motion";
import { setTheme, useTheme, type ThemeChoice } from "../../lib/theme";

const OPTIONS = [
  { value: "light" as ThemeChoice, label: "nav.themeLight" as const, icon: Sun },
  { value: "dark" as ThemeChoice, label: "nav.themeDark" as const, icon: Moon },
  { value: "system" as ThemeChoice, label: "nav.themeSystem" as const, icon: Monitor },
];

export function ThemeToggle() {
  const { t } = useTranslation();
  const { choice, resolved } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function pick(value: ThemeChoice) {
    setOpen(false);
    const r = buttonRef.current?.getBoundingClientRect();
    setTheme(value, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  }

  const Icon = resolved === "light" ? Sun : Moon;

  return (
    <div className="relative" ref={ref}>
      <button
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("nav.theme")}
        className="relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.06)] transition-colors overflow-hidden"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={resolved}
            initial={{ y: 18, rotate: -90, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            exit={{ y: -18, rotate: 90, opacity: 0 }}
            transition={SPRING}
            className="flex"
          >
            <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
          </motion.span>
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: DURATION.fast } }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 mt-2 w-44 p-1.5 bg-[var(--color-surface-raised)] border border-[var(--color-line)] rounded-[14px] shadow-[0_24px_60px_-12px_rgb(0_0_0/0.45)]"
          >
            {OPTIONS.map((option, i) => {
              const active = option.value === choice;
              return (
                <motion.button
                  key={option.value}
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => pick(option.value)}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i, duration: DURATION.base, ease: EASE_OUT }}
                  className={`group relative flex w-full items-center gap-3 px-3 h-10 rounded-lg text-sm transition-colors ${
                    active ? "text-[var(--color-ink)]" : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="theme-active"
                      transition={SPRING}
                      className="absolute inset-0 rounded-lg bg-[rgb(var(--overlay)/0.06)]"
                    />
                  )}
                  <option.icon
                    className="relative w-4 h-4 transition-transform duration-300 group-hover:rotate-[20deg] group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="relative flex-1 text-left">{t(option.label)}</span>
                  {active && <Check className="relative w-3.5 h-3.5 text-[var(--color-accent-fg)]" aria-hidden="true" />}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
