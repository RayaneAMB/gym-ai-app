/** Brand mark: a barbell drawn on the volt grid. Matches public/favicon.svg. */
export function LogoMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="var(--color-accent)" />
      <path
        d="M9 11.5h3v9H9zM20 11.5h3v9h-3zM6.5 13.5h2.5v5H6.5zM23 13.5h2.5v5H23zM12 14.75h8v2.5h-8z"
        fill="var(--color-accent-ink)"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="w-8 h-8 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105" />
      <span className="text-[19px] font-[850] tracking-[-0.03em] [font-stretch:115%]">GymAI</span>
    </span>
  );
}
