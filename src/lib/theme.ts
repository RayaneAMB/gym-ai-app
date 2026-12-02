import { useSyncExternalStore } from "react";

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "gymai-theme";
const media = window.matchMedia("(prefers-color-scheme: light)");
const listeners = new Set<() => void>();

function readChoice(): ThemeChoice {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
}

let choice: ThemeChoice = readChoice();

function resolve(c: ThemeChoice): ResolvedTheme {
  if (c === "system") return media.matches ? "light" : "dark";
  return c;
}

/** Mirrors the inline script in index.html, which runs before React. */
function apply() {
  const resolved = resolve(choice);
  document.documentElement.dataset.theme = resolved;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", resolved === "light" ? "#f5f5f2" : "#0a0a0c");
}

function emit() {
  apply();
  listeners.forEach((l) => l());
}

// "System" follows the OS live, e.g. when it switches to dark at sunset.
media.addEventListener("change", () => {
  if (choice === "system") emit();
});

// Keep several open tabs in sync.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    choice = readChoice();
    emit();
  }
});

/**
 * Switches theme. When the browser supports view transitions, the new theme
 * spreads as a circle from `origin` (the button that was clicked).
 */
export function setTheme(next: ThemeChoice, origin?: { x: number; y: number }) {
  const before = resolve(choice);
  const commit = () => {
    choice = next;
    localStorage.setItem(STORAGE_KEY, next);
    emit();
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (
    !origin ||
    reduced ||
    before === resolve(next) ||
    !document.startViewTransition ||
    document.visibilityState !== "visible"
  ) {
    commit();
    return;
  }

  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );
  const transition = document.startViewTransition(commit);
  void transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${origin.x}px ${origin.y}px)`,
          `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
        ],
      },
      { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  const current = useSyncExternalStore(subscribe, () => choice);
  const resolved = useSyncExternalStore(subscribe, () => resolve(choice));
  return { choice: current, resolved };
}
