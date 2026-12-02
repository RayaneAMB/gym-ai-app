/**
 * Contract shared with the API. The server validates every payload against the
 * same vocabulary (server/src/domain), and the database enforces it with CHECK
 * constraints (server/migrations).
 */

export const GOALS = ["bulk", "cut", "recomp", "strength", "endurance", "maintain"] as const;
export const EXPERIENCE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const EQUIPMENT = ["full_gym", "home_gym", "dumbbells", "bodyweight"] as const;
export const SPLITS = ["full_body", "upper_lower", "push_pull_legs", "custom"] as const;

export type Goal = (typeof GOALS)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];
export type Equipment = (typeof EQUIPMENT)[number];
export type Split = (typeof SPLITS)[number];

export interface User {
  id: string;
  email: string;
  name?: string;
  image?: string | null;
}

export interface TrainingProfile {
  goal: Goal;
  experience: ExperienceLevel;
  daysPerWeek: number;
  sessionLength: number;
  equipment: Equipment;
  split: Split;
  injuries: string | null;
  /** Explicit consent to store the injury notes (health data). */
  healthConsent: boolean;
}

/**
 * `sets` and `reps` are strings, not numbers: models answer with ranges
 * ("3-4", "8-12") as often as with single values.
 */
export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  rpe: number;
  notes?: string;
  alternatives?: string[];
}

export interface DaySchedule {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface PlanOverview {
  goal: string;
  frequency: string;
  split: string;
  notes: string;
}

export interface TrainingPlanContent {
  overview: PlanOverview;
  weeklySchedule: DaySchedule[];
  progression: string;
}

export interface TrainingPlan {
  id: string;
  version: number;
  created_at: string;
  /** Which model wrote it; "demo" for the offline sample generator. */
  model: string | null;
  plan: TrainingPlanContent;
}

export interface PlanRevision {
  id: string;
  version: number;
  created_at: string;
}

/** What the live view draws while a plan is still being written. */
export interface PartialExercise {
  name: string;
  sets?: string;
  reps?: string;
  rest?: string;
  rpe?: number;
}

export interface PartialDay {
  day: string;
  focus?: string;
  exercises: PartialExercise[];
}

export interface PartialPlan {
  overview: { goal?: string; split?: string };
  weeklySchedule: PartialDay[];
}

export type GenerationEvent =
  | { type: "start"; demo: boolean }
  | { type: "partial"; plan: PartialPlan }
  | { type: "reset" }
  | { type: "ping" }
  | { type: "done"; plan: TrainingPlan }
  | { type: "error"; error: string; code?: string };
