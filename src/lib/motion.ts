import type { Transition, Variants } from "framer-motion";

/**
 * Shared motion vocabulary. Every animated surface draws from these so the
 * product moves with one rhythm instead of a dozen ad-hoc timings.
 */

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export const DURATION = {
  fast: 0.16,
  base: 0.28,
  slow: 0.5,
} as const;

/** Snappy spring for things the user moves directly (chips, tabs, sheets). */
export const SPRING: Transition = { type: "spring", stiffness: 520, damping: 40, mass: 0.9 };

/** Softer spring for larger surfaces. */
export const SPRING_SOFT: Transition = { type: "spring", stiffness: 300, damping: 34 };

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
  exit: { opacity: 0, y: -4, transition: { duration: DURATION.fast, ease: EASE_IN_OUT } },
};

export const stagger = (step = 0.06, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});

export const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT } },
};

/** Horizontal slide that follows the direction of travel through a wizard. */
export const slide: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 28 }),
  center: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -20,
    transition: { duration: DURATION.fast, ease: EASE_IN_OUT },
  }),
};
