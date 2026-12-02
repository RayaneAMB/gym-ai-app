import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const INTERACTIVE =
  'a, button, [role="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], label, summary, select, [data-cursor="hover"]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

type Mode = "default" | "hover" | "text" | "hidden";

/**
 * Volt cursor: a dot that tracks the pointer exactly, and a ring that follows
 * on a spring. The ring grows over anything clickable, tightens on press, and
 * steps aside over text fields so the native caret can do its job.
 *
 * Only for precise pointers (mouse, trackpad) and only when the user hasn't
 * asked for reduced motion; touch devices keep their native behaviour.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("hidden");
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 420, damping: 32, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 420, damping: 32, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduced.matches);
    update();
    fine.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-custom-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as Element | null;
      setMode(
        target?.closest(TEXT) ? "text" : target?.closest(INTERACTIVE) ? "hover" : "default",
      );
    };
    const onLeave = () => setMode("hidden");
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const visible = mode === "default" || mode === "hover";
  const ringScale = mode === "hover" ? (pressed ? 1.2 : 1.6) : pressed ? 0.7 : 1;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      <motion.div
        style={{ x: ringX, y: ringY }}
        className="absolute left-0 top-0"
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.15 }}
      >
        <motion.div
          animate={{
            scale: ringScale,
            backgroundColor: mode === "hover" ? "var(--color-accent-soft)" : "rgba(0,0,0,0)",
          }}
          transition={{ type: "spring", stiffness: 400, damping: 24 }}
          className="-ml-4 -mt-4 w-8 h-8 rounded-full border-[1.5px] border-[var(--cursor-ring)]"
        />
      </motion.div>

      <motion.div
        style={{ x, y }}
        className="absolute left-0 top-0"
        animate={{ opacity: visible ? 1 : 0, scale: mode === "hover" ? 0.5 : pressed ? 0.8 : 1 }}
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
      >
        <div className="-ml-1 -mt-1 w-2 h-2 rounded-full bg-[var(--color-accent)] shadow-[0_0_0_1px_var(--cursor-ring),0_0_12px_2px_rgb(204_255_0/0.55)]" />
      </motion.div>
    </div>
  );
}
