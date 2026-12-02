export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap select-none " +
  "rounded-[var(--radius-control)] transition-[background-color,border-color,color,box-shadow,transform] duration-200 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-accent)] text-[var(--color-accent-ink)] hover:bg-[var(--color-accent-strong)] overflow-hidden isolate " +
    "before:absolute before:inset-y-0 before:-left-1/2 before:w-1/2 before:-skew-x-12 before:-z-10 " +
    "before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent " +
    "before:-translate-x-full hover:before:translate-x-[400%] before:transition-transform before:duration-700 before:ease-out " +
    "shadow-[0_0_0_1px_rgb(204_255_0/0.4),0_8px_24px_-8px_rgb(204_255_0/0.45)] hover:shadow-[0_0_0_1px_rgb(204_255_0/0.6),0_10px_32px_-8px_rgb(204_255_0/0.6)]",
  secondary:
    "bg-[var(--color-surface-raised)] text-[var(--color-ink)] border border-[var(--color-line-strong)] " +
    "hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-line-hover)]",
  ghost:
    "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.04)]",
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
