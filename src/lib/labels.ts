import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Anchor,
  BicepsFlexed,
  Building2,
  Dumbbell,
  Flame,
  HeartPulse,
  House,
  PersonStanding,
  Scale,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import type { Equipment, ExperienceLevel, Goal, Split, TrainingProfile } from "../types";

/**
 * Choices for the canonical API vocabulary. The values never change; the
 * labels come from the active language (src/i18n).
 */

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
  icon?: LucideIcon;
}

const GOALS: { value: Goal; icon: LucideIcon }[] = [
  { value: "bulk", icon: BicepsFlexed },
  { value: "cut", icon: Flame },
  { value: "recomp", icon: Scale },
  { value: "strength", icon: Trophy },
  { value: "endurance", icon: HeartPulse },
  { value: "maintain", icon: Anchor },
];
const EXPERIENCE: ExperienceLevel[] = ["beginner", "intermediate", "advanced"];
const EQUIPMENT: { value: Equipment; icon: LucideIcon }[] = [
  { value: "full_gym", icon: Building2 },
  { value: "home_gym", icon: House },
  { value: "dumbbells", icon: Dumbbell },
  { value: "bodyweight", icon: PersonStanding },
];
const SPLITS: Split[] = ["custom", "full_body", "upper_lower", "push_pull_legs"];

/** Translated option lists, recomputed when the language changes. */
export function useOptions() {
  const { t, i18n } = useTranslation();

  return useMemo(() => {
    const GOAL_OPTIONS: Option<Goal>[] = GOALS.map(({ value, icon }) => ({
      value,
      icon,
      label: t(`options.goal.${value}.label`),
      hint: t(`options.goal.${value}.hint`),
    }));
    const EXPERIENCE_OPTIONS: Option<ExperienceLevel>[] = EXPERIENCE.map((value) => ({
      value,
      label: t(`options.experience.${value}.label`),
      hint: t(`options.experience.${value}.hint`),
    }));
    const EQUIPMENT_OPTIONS: Option<Equipment>[] = EQUIPMENT.map(({ value, icon }) => ({
      value,
      icon,
      label: t(`options.equipment.${value}.label`),
      hint: t(`options.equipment.${value}.hint`),
    }));
    const SPLIT_OPTIONS: Option<Split>[] = SPLITS.map((value) => ({
      value,
      label: t(`options.split.${value}.label`),
      hint: t(`options.split.${value}.hint`),
    }));
    const DAYS_OPTIONS: Option<string>[] = [2, 3, 4, 5, 6].map((d) => ({ value: String(d), label: String(d) }));
    const SESSION_OPTIONS: Option<string>[] = [30, 45, 60, 90].map((m) => ({
      value: String(m),
      label: t("options.minutes", { count: m }),
    }));

    const find = <T extends string>(options: Option<T>[], value: T) =>
      options.find((o) => o.value === value)?.label ?? value;

    return {
      GOAL_OPTIONS,
      EXPERIENCE_OPTIONS,
      EQUIPMENT_OPTIONS,
      SPLIT_OPTIONS,
      DAYS_OPTIONS,
      SESSION_OPTIONS,
      labelFor: {
        goal: (v: Goal) => find(GOAL_OPTIONS, v),
        experience: (v: ExperienceLevel) => find(EXPERIENCE_OPTIONS, v),
        equipment: (v: Equipment) => find(EQUIPMENT_OPTIONS, v),
        split: (v: Split) => find(SPLIT_OPTIONS, v),
      },
    };
    // i18n.language makes the lists follow a language switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, i18n.language]);
}

/** Used when someone reaches onboarding without a saved profile. */
export const DEFAULT_PROFILE: TrainingProfile = {
  goal: "bulk",
  experience: "intermediate",
  daysPerWeek: 4,
  sessionLength: 60,
  equipment: "full_gym",
  split: "custom",
  injuries: null,
  healthConsent: false,
};
