import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { RefreshCcw, X } from "lucide-react";

import type { TrainingProfile } from "../../types";
import { useTranslation } from "react-i18next";

import { useOptions } from "../../lib/labels";
import { DURATION, SPRING_SOFT } from "../../lib/motion";
import { Button } from "../ui/Button";
import { HealthConsent, OptionCards, Segmented, TextArea } from "../ui/Choice";

interface Props {
  open: boolean;
  /** The athlete's saved settings — the drawer opens on these, never on defaults. */
  profile: TrainingProfile;
  onClose: () => void;
  onSubmit: (profile: TrainingProfile) => void;
}

/**
 * Bottom sheet for adjusting the profile before regenerating a plan. It can be
 * dismissed with Escape, the backdrop, the close button, or by dragging the
 * handle down.
 *
 * It always opens on the saved profile: an earlier version kept its own
 * hardcoded defaults and silently overwrote the athlete's choices.
 */
export default function RecalibrateDrawer({ open, profile, onClose, onSubmit }: Props) {
  const { t } = useTranslation();
  const { GOAL_OPTIONS, EXPERIENCE_OPTIONS, DAYS_OPTIONS, SESSION_OPTIONS, EQUIPMENT_OPTIONS, SPLIT_OPTIONS } =
    useOptions();
  const [form, setForm] = useState<TrainingProfile>(profile);
  const [consentMissing, setConsentMissing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();

  // Re-sync each time it opens so it never shows stale edits from last time.
  // Done during render, not in an effect, so the first painted frame already
  // shows the saved settings.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setForm(profile);
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  function update<K extends keyof TrainingProfile>(key: K, value: TrainingProfile[K]) {
    if (key === "healthConsent" || key === "injuries") setConsentMissing(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onDragEnd(_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose();
  }

  const changed = JSON.stringify(form) !== JSON.stringify(profile);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.base }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[6px] z-[60]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="recalibrate-title"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: { duration: DURATION.base, ease: [0.4, 0, 1, 1] } }}
            transition={SPRING_SOFT}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={onDragEnd}
            className="fixed bottom-0 inset-x-0 z-[70] mx-auto max-w-2xl max-h-[92dvh] flex flex-col bg-[var(--color-surface)] border border-b-0 border-[var(--color-line-strong)] rounded-t-[24px] shadow-[0_-24px_80px_-12px_rgb(0_0_0/0.8)]"
          >
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--color-line-strong)]" aria-hidden="true" />
            </div>

            <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-2 pb-5 border-b border-[var(--color-line)]">
              <div>
                <h2
                  id="recalibrate-title"
                  className="text-[22px] font-[800] tracking-[-0.02em] [font-stretch:112%] text-[var(--color-ink)]"
                >
                  {t("drawer.title")}
                </h2>
                <p className="mt-1 text-[14px] text-[var(--color-ink-subtle)]">
                  {t("drawer.sub")}
                </p>
              </div>
              <button
                ref={closeRef}
                onClick={onClose}
                aria-label={t("common.close")}
                className="-mr-2 p-2 rounded-lg text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.05)] transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-7">
              <OptionCards
                legend={t("onboarding.goal")}
                options={GOAL_OPTIONS}
                value={form.goal}
                onChange={(v) => update("goal", v)}
                compact
              />
              <OptionCards
                legend={t("drawer.level")}
                options={EXPERIENCE_OPTIONS}
                value={form.experience}
                onChange={(v) => update("experience", v)}
                columns={3}
                compact
              />
              <div className="grid sm:grid-cols-2 gap-7 sm:gap-5">
                <Segmented
                  legend={t("onboarding.days")}
                  options={DAYS_OPTIONS}
                  value={String(form.daysPerWeek)}
                  onChange={(v) => update("daysPerWeek", Number(v))}
                />
                <Segmented
                  legend={t("onboarding.session")}
                  options={SESSION_OPTIONS}
                  value={String(form.sessionLength)}
                  onChange={(v) => update("sessionLength", Number(v))}
                />
              </div>
              <OptionCards
                legend={t("onboarding.equipment")}
                options={EQUIPMENT_OPTIONS}
                value={form.equipment}
                onChange={(v) => update("equipment", v)}
                compact
              />
              <OptionCards
                legend={t("onboarding.split")}
                options={SPLIT_OPTIONS}
                value={form.split}
                onChange={(v) => update("split", v)}
                compact
              />
              <TextArea
                id="recalibrate-injuries"
                label={t("onboarding.injuries")}
                optional
                rows={2}
                value={form.injuries ?? ""}
                onChange={(v) => update("injuries", v || null)}
                placeholder={t("drawer.injuriesPlaceholder")}
              />
              <div className="-mt-4">
                <HealthConsent
                  show={Boolean(form.injuries)}
                  checked={form.healthConsent}
                  onChange={(v) => update("healthConsent", v)}
                  error={consentMissing}
                />
              </div>
            </div>

            <div className="flex gap-3 px-6 sm:px-8 py-4 border-t border-[var(--color-line)] bg-[var(--color-surface)] pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button variant="ghost" size="lg" onClick={onClose}>
                {t("common.cancel")}
              </Button>
              <Button size="lg" className="flex-1" onClick={() => {
                  if (form.injuries && !form.healthConsent) return setConsentMissing(true);
                  onSubmit(form);
                }}>
                <RefreshCcw className="w-4 h-4" aria-hidden="true" />
                {changed ? t("drawer.createNew") : t("drawer.recreate")}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
