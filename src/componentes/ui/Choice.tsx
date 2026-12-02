import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

import type { Option } from "../../lib/labels";
import { SPRING } from "../../lib/motion";

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  const className = "block text-[13px] font-medium text-[var(--color-ink-muted)] mb-2.5";
  return htmlFor ? (
    <label htmlFor={htmlFor} className={className}>
      {children}
    </label>
  ) : (
    <span className={className}>{children}</span>
  );
}

/**
 * Card-style single choice. The selection ring is one shared layout element,
 * so it glides from the old choice to the new one — the motion shows what
 * changed.
 */
export function OptionCards<T extends string>({
  legend,
  options,
  value,
  onChange,
  columns = 2,
  compact = false,
}: {
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  columns?: 1 | 2 | 3;
  compact?: boolean;
}) {
  const groupId = useId();
  const cols = { 1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 3: "grid-cols-1 sm:grid-cols-3" }[
    columns
  ];

  return (
    <fieldset>
      <legend className="contents">
        <FieldLabel>{legend}</FieldLabel>
      </legend>
      <div className={`grid ${cols} gap-2`}>
        {options.map((option) => {
          const active = option.value === value;
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative flex items-center gap-3 text-left rounded-[12px] border transition-colors duration-200 active:scale-[0.985] transition-transform
                ${compact ? "px-3.5 py-3" : "px-4 py-3.5"}
                ${
                  active
                    ? "border-transparent bg-[var(--color-accent-soft)]"
                    : "border-[var(--color-line)] bg-white/[0.025] hover:border-[var(--color-line-strong)] hover:bg-white/[0.05]"
                }`}
            >
              {active && (
                <motion.span
                  layoutId={`${groupId}-ring`}
                  transition={SPRING}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[12px] border-[1.5px] border-[var(--color-accent)]"
                />
              )}
              {Icon && (
                <span
                  className={`relative w-9 h-9 shrink-0 rounded-[9px] flex items-center justify-center transition-colors duration-200 ${
                    active
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "bg-white/[0.04] text-[var(--color-ink-subtle)]"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                </span>
              )}
              <span className="relative flex-1 min-w-0">
                <span
                  className={`block text-[14px] font-semibold leading-tight transition-colors ${
                    active ? "text-[var(--color-ink)]" : "text-[var(--color-ink-muted)]"
                  }`}
                >
                  {option.label}
                </span>
                {option.hint && !compact && (
                  <span className="block mt-0.5 text-[12.5px] text-[var(--color-ink-subtle)] leading-snug">
                    {option.hint}
                  </span>
                )}
              </span>
              <span
                aria-hidden="true"
                className={`relative w-5 h-5 shrink-0 rounded-full flex items-center justify-center transition-all duration-200 ${
                  active
                    ? "bg-[var(--color-accent)] scale-100 opacity-100"
                    : "border border-[var(--color-line-strong)] scale-90 opacity-70"
                }`}
              >
                {active && (
                  <Check className="w-3 h-3 text-[var(--color-accent-ink)]" strokeWidth={3.5} />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Pill-style segmented control for short numeric choices (days, minutes). */
export function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const groupId = useId();
  return (
    <fieldset>
      <legend className="contents">
        <FieldLabel>{legend}</FieldLabel>
      </legend>
      <div className="flex p-1 rounded-[12px] bg-[var(--color-surface)] border border-[var(--color-line)]">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative flex-1 h-10 rounded-[9px] text-[13.5px] font-semibold tabular whitespace-nowrap transition-colors duration-200 ${
                active
                  ? "text-[var(--color-accent-ink)]"
                  : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`${groupId}-pill`}
                  transition={SPRING}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[9px] bg-[var(--color-accent)]"
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TextArea({
  id,
  label,
  optional,
  hint,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id}>
        {label}
        {optional && <span className="text-[var(--color-ink-faint)] font-normal"> (facultatif)</span>}
      </FieldLabel>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        maxLength={500}
        placeholder={placeholder}
        className="w-full bg-[var(--color-surface)] border border-[var(--color-line)] text-[var(--color-ink)] rounded-[12px] px-4 py-3 text-[14px] leading-relaxed resize-none outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[var(--color-ink-faint)] hover:border-[var(--color-line-strong)] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_rgb(204_255_0/0.12)]"
      />
      {hint && <p className="mt-2 text-[12.5px] text-[var(--color-ink-faint)]">{hint}</p>}
    </div>
  );
}
