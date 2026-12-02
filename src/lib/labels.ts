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
 * French labels for the canonical API vocabulary.
 *
 * Onboarding and the dashboard used to keep their own copies of these lists,
 * and both sent the *labels* to the API instead of the canonical values — so
 * the server could not match them and quietly fell back to defaults.
 */

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
  icon?: LucideIcon;
}

export const GOAL_OPTIONS: Option<Goal>[] = [
  { value: "bulk", label: "Prise de masse", hint: "Gagner du muscle", icon: BicepsFlexed },
  { value: "cut", label: "Sèche", hint: "Perdre du gras, garder le muscle", icon: Flame },
  { value: "recomp", label: "Recomposition", hint: "Les deux à la fois", icon: Scale },
  { value: "strength", label: "Force maximale", hint: "Soulever plus lourd", icon: Trophy },
  { value: "endurance", label: "Endurance", hint: "Tenir plus longtemps", icon: HeartPulse },
  { value: "maintain", label: "Maintien", hint: "Garder le niveau acquis", icon: Anchor },
];

export const EXPERIENCE_OPTIONS: Option<ExperienceLevel>[] = [
  { value: "beginner", label: "Débutant", hint: "Moins d'un an" },
  { value: "intermediate", label: "Intermédiaire", hint: "1 à 3 ans" },
  { value: "advanced", label: "Avancé", hint: "Plus de 3 ans" },
];

export const EQUIPMENT_OPTIONS: Option<Equipment>[] = [
  { value: "full_gym", label: "Salle complète", hint: "Machines, barres, poulies", icon: Building2 },
  { value: "home_gym", label: "Home gym", hint: "Rack, barre, banc", icon: House },
  { value: "dumbbells", label: "Haltères", hint: "Une paire ou plus", icon: Dumbbell },
  { value: "bodyweight", label: "Poids du corps", hint: "Aucun matériel", icon: PersonStanding },
];

export const SPLIT_OPTIONS: Option<Split>[] = [
  { value: "custom", label: "Au choix de l'IA", hint: "Selon vos réponses" },
  { value: "full_body", label: "Full body", hint: "Tout le corps à chaque séance" },
  { value: "upper_lower", label: "Haut / bas", hint: "Alternance haut et bas du corps" },
  { value: "push_pull_legs", label: "Push / pull / jambes", hint: "Poussée, tirage, jambes" },
];

export const DAYS_OPTIONS: Option<string>[] = [2, 3, 4, 5, 6].map((d) => ({
  value: String(d),
  label: `${d} jours`,
}));

export const SESSION_OPTIONS: Option<string>[] = [30, 45, 60, 90].map((m) => ({
  value: String(m),
  label: `${m} min`,
}));

function lookup<T extends string>(options: Option<T>[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export const labelFor = {
  goal: (v: Goal) => lookup(GOAL_OPTIONS, v),
  experience: (v: ExperienceLevel) => lookup(EXPERIENCE_OPTIONS, v),
  equipment: (v: Equipment) => lookup(EQUIPMENT_OPTIONS, v),
  split: (v: Split) => lookup(SPLIT_OPTIONS, v),
};

/** Used when someone reaches onboarding without a saved profile. */
export const DEFAULT_PROFILE: TrainingProfile = {
  goal: "bulk",
  experience: "intermediate",
  daysPerWeek: 4,
  sessionLength: 60,
  equipment: "full_gym",
  split: "custom",
  injuries: null,
};
