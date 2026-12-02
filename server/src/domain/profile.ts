import { z } from "zod";

/**
 * Canonical vocabulary for a training profile. The same values are enforced by
 * CHECK constraints in the database (server/migrations) and mirrored by the
 * client in src/types — the three must stay in step.
 */
export const GOALS = ["bulk", "cut", "recomp", "strength", "endurance", "maintain"] as const;
export const EXPERIENCE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const EQUIPMENT = ["full_gym", "home_gym", "dumbbells", "bodyweight"] as const;
export const SPLITS = ["full_body", "upper_lower", "push_pull_legs", "custom"] as const;
export const DAYS_PER_WEEK = [2, 3, 4, 5, 6] as const;
export const SESSION_LENGTHS = [30, 45, 60, 90] as const;

const oneOf = <T extends number>(values: readonly T[], label: string) =>
  z.coerce
    .number()
    .int()
    .refine((v): v is T => (values as readonly number[]).includes(v), {
      message: `${label} doit valoir ${values.join(", ")}`,
    });

/** Shape accepted by `PUT /api/profile`. */
export const profileInputSchema = z
  .object({
    goal: z.enum(GOALS),
    experience: z.enum(EXPERIENCE_LEVELS),
    daysPerWeek: oneOf(DAYS_PER_WEEK, "daysPerWeek"),
    sessionLength: oneOf(SESSION_LENGTHS, "sessionLength"),
    equipment: z.enum(EQUIPMENT),
    split: z.enum(SPLITS),
    injuries: z
      .string()
      .trim()
      .max(500, "500 caractères maximum")
      .nullish()
      .transform((v) => v || null),
    /**
     * Explicit consent to process the injury notes, which are health data
     * (GDPR art. 9). Required whenever injuries are sent.
     */
    healthConsent: z.boolean().default(false),
  })
  .superRefine((p, ctx) => {
    if (p.injuries && !p.healthConsent) {
      ctx.addIssue({
        code: "custom",
        path: ["healthConsent"],
        message: "Votre accord est nécessaire pour enregistrer des informations de santé",
      });
    }
  });

export type TrainingProfile = z.infer<typeof profileInputSchema>;
