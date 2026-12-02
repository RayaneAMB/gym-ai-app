export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap select-none " +
  "rounded-[var(--radius-control)] transition-[background-color,border-color,color,box-shadow,transform] duration-200 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-accent)] text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-strong)] " +
    "shadow-[0_0_0_1px_rgb(204_255_0/0.4),0_8px_24px_-8px_rgb(204_255_0/0.45)] hover:shadow-[0_0_0_1px_rgb(204_255_0/0.6),0_10px_32px_-8px_rgb(204_255_0/0.6)]",
  secondary:
    "bg-[var(--color-surface-raised)] text-[var(--color-ink)] border border-[var(--color-line-strong)] " +
    "hover:bg-[var(--color-surface-hover)] hover:border-[#4a4a52]",
  ghost:
    "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-white/[0.04]",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

/** Shared by <Button> and by links styled as buttons, so a CTA is never a button inside a link. */
export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = "",
) {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
}
