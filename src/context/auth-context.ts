import { createContext } from "react";
import type { PartialPlan, TrainingPlan, TrainingProfile, User } from "../types";

export type GenerationState =
  | { status: "idle" }
  | { status: "streaming"; partial: PartialPlan | null; demo: boolean; restarts: number }
  | { status: "done"; plan: TrainingPlan }
  | { status: "error"; message: string };

export interface AuthContextValue {
  user: User | null;
  profile: TrainingProfile | null;
  plan: TrainingPlan | null;

  /** True until the session has been resolved — the app can't route before this. */
  isAuthLoading: boolean;
  /**
   * True after the user signed out on purpose (or deleted their account), as
   * opposed to a session that expired: the first goes home, the second goes
   * to sign-in and back.
   */
  signedOutOnPurpose: boolean;
  /** The API rejected the session: sign-in should say why. */
  sessionExpired: boolean;
  /** True while the profile and plan are being fetched for a signed-in user. */
  isDataLoading: boolean;
  /** True while a plan is being written. */
  isGenerating: boolean;
  generation: GenerationState;

  error: string | null;
  clearError: () => void;

  saveProfile: (profile: TrainingProfile) => Promise<void>;
  /** Resolves `true` once the new plan is stored; failures land in `generation`. */
  generatePlan: () => Promise<boolean>;
  cancelGeneration: () => void;
  dismissGeneration: () => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
