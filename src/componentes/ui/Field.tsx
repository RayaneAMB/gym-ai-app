import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  /** Shown at the right of the label, e.g. a "Forgot password?" link. */
  aside?: ReactNode;
}

/**
 * Labelled text input with an inline error. Password fields get a show/hide
 * toggle, because typing a password blind on a phone is how people get locked out.
 */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, hint, aside, type = "text", id, className = "", ...props },
  ref,
) {
  const { t } = useTranslation();
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <label htmlFor={inputId} className="text-[13px] font-medium text-[var(--color-ink-muted)]">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={isPassword && reveal ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full h-12 rounded-[12px] bg-[var(--color-surface)] border px-4 text-[15px] text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] outline-none transition-[border-color,box-shadow] duration-200 ${
            isPassword ? "pr-12" : ""
          } ${
            error
              ? "border-[var(--color-danger)]/60 focus:shadow-[0_0_0_3px_rgb(255_107_107/0.15)]"
              : "border-[var(--color-line)] hover:border-[var(--color-line-strong)] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_rgb(204_255_0/0.12)]"
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            aria-label={reveal ? t("field.hidePassword") : t("field.showPassword")}
            aria-pressed={reveal}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[var(--color-ink-faint)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.04)] transition-colors"
          >
            {reveal ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="error"
            id={`${inputId}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[13px] text-[var(--color-danger)] overflow-hidden"
          >
            <span className="block pt-2">{error}</span>
          </motion.p>
        ) : hint ? (
          <p id={`${inputId}-hint`} className="pt-2 text-[12.5px] text-[var(--color-ink-faint)]">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

/** Banner for form-level messages: errors, or confirmations like "email sent". */
export function FormMessage({
  tone,
  children,
}: {
  tone: "error" | "success" | "info";
  children: ReactNode;
}) {
  const styles = {
    error: "bg-[var(--color-danger)]/10 border-[var(--color-danger)]/25 text-[var(--color-danger)]",
    success: "bg-[var(--color-accent-soft)] border-[var(--color-accent)]/25 text-[var(--color-ink)]",
    info: "bg-[rgb(var(--overlay)/0.03)] border-[var(--color-line-strong)] text-[var(--color-ink-muted)]",
  }[tone];
  return (
    <motion.div
      role={tone === "error" ? "alert" : "status"}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-[12px] border px-4 py-3 text-[14px] leading-relaxed ${styles}`}
    >
      {children}
    </motion.div>
  );
}
