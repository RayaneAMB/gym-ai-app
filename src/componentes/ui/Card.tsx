import { type HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "bordered";
}

const VARIANTS = {
  default: "bg-[var(--color-surface-raised)] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.8)]",
  bordered: "bg-[var(--color-surface)] border border-[var(--color-line)]",
} as const;

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className = "", variant = "bordered", children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={`rounded-[var(--radius-panel)] overflow-hidden ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});
