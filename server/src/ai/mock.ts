import type { Locale } from "../domain/locale.js";
import type { TrainingProfile } from "../domain/profile.js";
import type { CompletionStreamer } from "./streamer.js";

/**
 * Demo mode: used when no AI key is configured. It writes a believable plan
 * for the given profile and streams it in small chunks, exactly like a real
 * model, so the whole pipeline — partial parsing, validation, storage and the
 * live view — runs on a laptop with no account anywhere.
 */

type Slot = "upper" | "lower" | "push" | "pull" | "legs" | "full";

interface Move {
  name: string;
  alt: string[];
}

const BANK: Record<"gym" | "dumbbells" | "bodyweight", Record<Slot, Move[]>> = {
  gym: {
    upper: [
      { name: "Développé couché", alt: ["Développé haltères", "Pompes lestées"] },
      { name: "Rowing barre buste penché", alt: ["Rowing poulie basse"] },
      { name: "Développé militaire", alt: ["Développé haltères assis"] },
      { name: "Tirage vertical", alt: ["Tractions"] },
      { name: "Curl barre EZ", alt: ["Curl haltères"] },
      { name: "Extension triceps poulie", alt: ["Dips"] },
      { name: "Élévations latérales", alt: ["Élévations latérales poulie"] },
    ],
    lower: [
      { name: "Squat barre", alt: ["Presse à cuisses", "Goblet squat"] },
      { name: "Soulevé de terre roumain", alt: ["Leg curl couché"] },
      { name: "Fentes bulgares", alt: ["Fentes marchées"] },
      { name: "Leg extension", alt: ["Sissy squat"] },
      { name: "Hip thrust", alt: ["Pont fessier"] },
      { name: "Mollets debout", alt: ["Mollets à la presse"] },
    ],
    push: [
      { name: "Développé couché", alt: ["Développé haltères"] },
      { name: "Développé incliné haltères", alt: ["Développé incliné machine"] },
      { name: "Développé militaire", alt: ["Développé Arnold"] },
      { name: "Écartés poulie", alt: ["Pec deck"] },
      { name: "Élévations latérales", alt: ["Élévations poulie"] },
      { name: "Extension triceps corde", alt: ["Barre au front"] },
    ],
    pull: [
      { name: "Tractions lestées", alt: ["Tirage vertical"] },
      { name: "Rowing barre buste penché", alt: ["Rowing T-bar"] },
      { name: "Rowing haltère un bras", alt: ["Rowing machine"] },
      { name: "Tirage visage poulie", alt: ["Oiseau haltères"] },
      { name: "Curl incliné", alt: ["Curl pupitre"] },
      { name: "Curl marteau", alt: ["Curl corde"] },
    ],
    legs: [
      { name: "Squat barre", alt: ["Hack squat"] },
      { name: "Soulevé de terre roumain", alt: ["Good morning"] },
      { name: "Presse à cuisses", alt: ["Fentes"] },
      { name: "Leg curl assis", alt: ["Nordic curl"] },
      { name: "Hip thrust", alt: ["Pont fessier"] },
      { name: "Mollets debout", alt: ["Mollets assis"] },
    ],
    full: [
      { name: "Squat barre", alt: ["Goblet squat"] },
      { name: "Développé couché", alt: ["Pompes"] },
      { name: "Rowing barre buste penché", alt: ["Rowing haltère"] },
      { name: "Soulevé de terre roumain", alt: ["Hip thrust"] },
      { name: "Développé militaire", alt: ["Développé haltères"] },
      { name: "Gainage planche", alt: ["Dead bug"] },
    ],
  },
  dumbbells: {
    upper: [
      { name: "Développé haltères au sol", alt: ["Pompes"] },
      { name: "Rowing haltère un bras", alt: ["Rowing haltères buste penché"] },
      { name: "Développé Arnold", alt: ["Développé haltères debout"] },
      { name: "Pull-over haltère", alt: ["Rowing haltères"] },
      { name: "Curl haltères", alt: ["Curl marteau"] },
      { name: "Extension triceps haltère", alt: ["Kickback"] },
    ],
    lower: [
      { name: "Goblet squat", alt: ["Squat haltères"] },
      { name: "Soulevé de terre roumain haltères", alt: ["Good morning haltère"] },
      { name: "Fentes bulgares haltères", alt: ["Fentes arrière"] },
      { name: "Step-up haltères", alt: ["Fentes marchées"] },
      { name: "Hip thrust haltère", alt: ["Pont fessier"] },
      { name: "Mollets haltères", alt: ["Mollets unilatéral"] },
    ],
    push: [
      { name: "Développé haltères au sol", alt: ["Pompes"] },
      { name: "Développé Arnold", alt: ["Développé haltères"] },
      { name: "Écartés haltères au sol", alt: ["Pompes larges"] },
      { name: "Élévations latérales", alt: ["Élévations frontales"] },
      { name: "Extension triceps haltère", alt: ["Pompes diamant"] },
    ],
    pull: [
      { name: "Rowing haltère un bras", alt: ["Rowing haltères"] },
      { name: "Pull-over haltère", alt: ["Rowing haltères buste penché"] },
      { name: "Oiseau haltères", alt: ["Rowing large"] },
      { name: "Curl haltères", alt: ["Curl concentré"] },
      { name: "Curl marteau", alt: ["Curl zottman"] },
    ],
    legs: [
      { name: "Goblet squat", alt: ["Squat haltères"] },
      { name: "Soulevé de terre roumain haltères", alt: ["Good morning"] },
      { name: "Fentes bulgares haltères", alt: ["Fentes"] },
      { name: "Hip thrust haltère", alt: ["Pont fessier"] },
      { name: "Mollets haltères", alt: ["Mollets unilatéral"] },
    ],
    full: [
      { name: "Goblet squat", alt: ["Fentes"] },
      { name: "Développé haltères au sol", alt: ["Pompes"] },
      { name: "Rowing haltère un bras", alt: ["Rowing haltères"] },
      { name: "Soulevé de terre roumain haltères", alt: ["Hip thrust"] },
      { name: "Développé Arnold", alt: ["Élévations latérales"] },
    ],
  },
  bodyweight: {
    upper: [
      { name: "Pompes", alt: ["Pompes sur genoux"] },
      { name: "Tractions", alt: ["Rowing inversé sous table"] },
      { name: "Pompes piquées", alt: ["Pompes surélevées"] },
      { name: "Dips entre deux chaises", alt: ["Pompes diamant"] },
      { name: "Superman", alt: ["Y-T-W au sol"] },
    ],
    lower: [
      { name: "Squat bulgare", alt: ["Fentes arrière"] },
      { name: "Pistol squat assisté", alt: ["Squat sauté"] },
      { name: "Pont fessier unilatéral", alt: ["Pont fessier"] },
      { name: "Nordic curl assisté", alt: ["Glissé ischios"] },
      { name: "Mollets unilatéral", alt: ["Mollets sur marche"] },
    ],
    push: [
      { name: "Pompes", alt: ["Pompes déclinées"] },
      { name: "Pompes piquées", alt: ["Pompes surélevées"] },
      { name: "Dips entre deux chaises", alt: ["Pompes diamant"] },
      { name: "Pompes archer", alt: ["Pompes larges"] },
    ],
    pull: [
      { name: "Tractions", alt: ["Rowing inversé"] },
      { name: "Rowing inversé sous table", alt: ["Rowing serviette"] },
      { name: "Superman", alt: ["Y-T-W au sol"] },
      { name: "Tractions supination", alt: ["Curl serviette"] },
    ],
    legs: [
      { name: "Squat bulgare", alt: ["Fentes"] },
      { name: "Pistol squat assisté", alt: ["Squat"] },
      { name: "Pont fessier unilatéral", alt: ["Pont fessier"] },
      { name: "Mollets unilatéral", alt: ["Sauts à la corde"] },
    ],
    full: [
      { name: "Squat sauté", alt: ["Squat"] },
      { name: "Pompes", alt: ["Pompes sur genoux"] },
      { name: "Rowing inversé sous table", alt: ["Tractions"] },
      { name: "Fentes arrière", alt: ["Squat bulgare"] },
      { name: "Gainage planche", alt: ["Mountain climbers"] },
    ],
  },
};

/** English names for the demo bank, so the demo plan follows the user's language. */
const EXERCISE_EN: Record<string, string> = {
  "Barre au front": "Skull crusher",
  "Curl barre EZ": "EZ-bar curl",
  "Curl concentré": "Concentration curl",
  "Curl corde": "Rope curl",
  "Curl haltères": "Dumbbell curl",
  "Curl incliné": "Incline curl",
  "Curl marteau": "Hammer curl",
  "Curl pupitre": "Preacher curl",
  "Curl serviette": "Towel curl",
  "Curl zottman": "Zottman curl",
  "Dead bug": "Dead bug",
  "Dips entre deux chaises": "Chair dips",
  "Dips": "Dips",
  "Développé Arnold": "Arnold press",
  "Développé couché": "Bench press",
  "Développé haltères assis": "Seated dumbbell press",
  "Développé haltères au sol": "Dumbbell floor press",
  "Développé haltères debout": "Standing dumbbell press",
  "Développé haltères": "Dumbbell press",
  "Développé incliné haltères": "Incline dumbbell press",
  "Développé incliné machine": "Incline machine press",
  "Développé militaire": "Overhead press",
  "Extension triceps corde": "Rope triceps extension",
  "Extension triceps haltère": "Dumbbell triceps extension",
  "Extension triceps poulie": "Cable triceps extension",
  "Fentes arrière": "Reverse lunges",
  "Fentes bulgares haltères": "Dumbbell Bulgarian split squat",
  "Fentes bulgares": "Bulgarian split squat",
  "Fentes marchées": "Walking lunges",
  "Fentes": "Lunges",
  "Gainage planche": "Plank",
  "Glissé ischios": "Hamstring slide",
  "Goblet squat": "Goblet squat",
  "Good morning haltère": "Dumbbell good morning",
  "Good morning": "Good morning",
  "Hack squat": "Hack squat",
  "Hip thrust haltère": "Dumbbell hip thrust",
  "Hip thrust": "Hip thrust",
  "Kickback": "Kickback",
  "Leg curl assis": "Seated leg curl",
  "Leg curl couché": "Lying leg curl",
  "Leg extension": "Leg extension",
  "Mollets assis": "Seated calf raise",
  "Mollets debout": "Standing calf raise",
  "Mollets haltères": "Dumbbell calf raise",
  "Mollets sur marche": "Step calf raise",
  "Mollets unilatéral": "Single-leg calf raise",
  "Mollets à la presse": "Leg press calf raise",
  "Mountain climbers": "Mountain climbers",
  "Nordic curl assisté": "Assisted Nordic curl",
  "Nordic curl": "Nordic curl",
  "Oiseau haltères": "Dumbbell reverse fly",
  "Pec deck": "Pec deck",
  "Pistol squat assisté": "Assisted pistol squat",
  "Pompes archer": "Archer push-ups",
  "Pompes diamant": "Diamond push-ups",
  "Pompes déclinées": "Decline push-ups",
  "Pompes larges": "Wide push-ups",
  "Pompes lestées": "Weighted push-ups",
  "Pompes piquées": "Pike push-ups",
  "Pompes sur genoux": "Knee push-ups",
  "Pompes surélevées": "Incline push-ups",
  "Pompes": "Push-ups",
  "Pont fessier unilatéral": "Single-leg glute bridge",
  "Pont fessier": "Glute bridge",
  "Presse à cuisses": "Leg press",
  "Pull-over haltère": "Dumbbell pullover",
  "Rowing T-bar": "T-bar row",
  "Rowing barre buste penché": "Bent-over barbell row",
  "Rowing haltère un bras": "One-arm dumbbell row",
  "Rowing haltère": "Dumbbell row",
  "Rowing haltères buste penché": "Bent-over dumbbell row",
  "Rowing haltères": "Dumbbell rows",
  "Rowing inversé sous table": "Under-table inverted row",
  "Rowing inversé": "Inverted row",
  "Rowing large": "Wide row",
  "Rowing machine": "Machine row",
  "Rowing poulie basse": "Seated cable row",
  "Rowing serviette": "Towel row",
  "Sauts à la corde": "Jump rope",
  "Sissy squat": "Sissy squat",
  "Soulevé de terre roumain haltères": "Dumbbell Romanian deadlift",
  "Soulevé de terre roumain": "Romanian deadlift",
  "Squat barre": "Back squat",
  "Squat bulgare": "Bulgarian split squat",
  "Squat haltères": "Dumbbell squat",
  "Squat sauté": "Jump squat",
  "Squat": "Squat",
  "Step-up haltères": "Dumbbell step-up",
  "Superman": "Superman",
  "Tirage vertical": "Lat pulldown",
  "Tirage visage poulie": "Cable face pull",
  "Tractions lestées": "Weighted pull-ups",
  "Tractions supination": "Chin-ups",
  "Tractions": "Pull-ups",
  "Y-T-W au sol": "Floor Y-T-W",
  "Écartés haltères au sol": "Dumbbell floor fly",
  "Écartés poulie": "Cable fly",
  "Élévations frontales": "Front raises",
  "Élévations latérales poulie": "Cable lateral raises",
  "Élévations latérales": "Lateral raises",
  "Élévations poulie": "Cable raises"
};

const tr = (name: string, locale: Locale) => (locale === "en" ? (EXERCISE_EN[name] ?? name) : name);

const FOCUS: Record<Locale, Record<Slot, string>> = {
  fr: {
    upper: "Haut du corps",
    lower: "Bas du corps",
    push: "Pectoraux, épaules, triceps",
    pull: "Dos, biceps",
    legs: "Jambes, fessiers",
    full: "Corps entier",
  },
  en: {
    upper: "Upper body",
    lower: "Lower body",
    push: "Chest, shoulders, triceps",
    pull: "Back, biceps",
    legs: "Legs, glutes",
    full: "Full body",
  },
};

/** Training days, by weekday index (0 = Monday). */
const DAY_INDEXES: Record<number, number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
};
const WEEKDAYS: Record<Locale, string[]> = {
  fr: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function slotsFor(profile: TrainingProfile, locale: Locale): { slots: Slot[]; label: string } {
  const n = profile.daysPerWeek;
  const cycle = (pattern: Slot[]) => Array.from({ length: n }, (_, i) => pattern[i % pattern.length]);
  const split =
    profile.split !== "custom"
      ? profile.split
      : n <= 3
        ? "full_body"
        : n === 4
          ? "upper_lower"
          : "push_pull_legs";
  const en = locale === "en";
  if (split === "full_body") return { slots: cycle(["full"]), label: "Full body" };
  if (split === "upper_lower") return { slots: cycle(["upper", "lower"]), label: en ? "Upper / lower" : "Haut / bas" };
  return { slots: cycle(["push", "pull", "legs"]), label: en ? "Push / pull / legs" : "Push / pull / jambes" };
}

const SCHEME: Record<TrainingProfile["goal"], { sets: string; reps: string; rest: string }> = {
  bulk: { sets: "4", reps: "8-10", rest: "2 min" },
  cut: { sets: "3", reps: "10-12", rest: "1 min 30" },
  recomp: { sets: "4", reps: "8-12", rest: "1 min 30" },
  strength: { sets: "5", reps: "4-6", rest: "3 min" },
  endurance: { sets: "3", reps: "15-20", rest: "45 s" },
  maintain: { sets: "3", reps: "8-12", rest: "1 min 30" },
};

const GOAL_TEXT: Record<Locale, Record<TrainingProfile["goal"], string>> = {
  fr: {
    bulk: "Prise de masse musculaire",
    cut: "Sèche en préservant le muscle",
    recomp: "Recomposition corporelle",
    strength: "Gain de force maximale",
    endurance: "Endurance musculaire",
    maintain: "Maintien de la condition",
  },
  en: {
    bulk: "Muscle gain",
    cut: "Fat loss while keeping muscle",
    recomp: "Body recomposition",
    strength: "Maximal strength",
    endurance: "Muscular endurance",
    maintain: "Maintaining fitness",
  },
};

const TEXT = {
  fr: {
    frequency: (n: number) => `${n} séances par semaine`,
    notes:
      "Programme de démonstration généré hors ligne. Gardez une à deux répétitions en réserve " +
      "et augmentez la charge dès que toutes les séries atteignent le haut de la fourchette.",
    mainLift: "Exercice principal : soignez l'échauffement.",
    progression:
      "Semaines 1 à 4 : ajoutez une répétition par série chaque semaine. Semaine 5 : allégez le " +
      "volume de moitié pour récupérer. Reprenez ensuite avec des charges légèrement supérieures.",
  },
  en: {
    frequency: (n: number) => `${n} sessions per week`,
    notes:
      "Demo program generated offline. Keep one or two reps in reserve and add load as soon as " +
      "every set reaches the top of the range.",
    mainLift: "Main lift: warm up properly.",
    progression:
      "Weeks 1 to 4: add one rep per set each week. Week 5: halve the volume to recover. " +
      "Then start again with slightly heavier loads.",
  },
};

export function buildDemoPlan(profile: TrainingProfile, locale: Locale = "fr") {
  const text = TEXT[locale];
  const equipment =
    profile.equipment === "bodyweight"
      ? "bodyweight"
      : profile.equipment === "dumbbells"
        ? "dumbbells"
        : "gym";
  const { slots, label } = slotsFor(profile, locale);
  const perSession = profile.sessionLength <= 30 ? 4 : profile.sessionLength <= 45 ? 5 : 6;
  const scheme = SCHEME[profile.goal];
  const baseRpe = profile.experience === "beginner" ? 7 : 8;

  return {
    overview: {
      goal: GOAL_TEXT[locale][profile.goal],
      split: label,
      frequency: text.frequency(profile.daysPerWeek),
      notes: text.notes,
    },
    weeklySchedule: slots.map((slot, i) => ({
      day: WEEKDAYS[locale][DAY_INDEXES[profile.daysPerWeek]?.[i] ?? i],
      focus: FOCUS[locale][slot],
      exercises: BANK[equipment][slot].slice(0, perSession).map((move, j) => ({
        name: tr(move.name, locale),
        sets: j === 0 && profile.goal !== "endurance" ? String(Number(scheme.sets) + 1) : scheme.sets,
        reps: scheme.reps,
        rest: scheme.rest,
        rpe: Math.min(9, baseRpe + (j === perSession - 1 ? 1 : 0)),
        notes: j === 0 ? text.mainLift : undefined,
        alternatives: move.alt.map((alt) => tr(alt, locale)),
      })),
    })),
    progression: text.progression,
  };
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

/** Streams `buildDemoPlan(profile)` as JSON text, chunk by chunk. */
export function createDemoStreamer(
  profile: TrainingProfile,
  locale: Locale = "fr",
  { chunkSize = 18, delayMs = 28 } = {},
): CompletionStreamer {
  return async function* stream({ signal }) {
    const text = JSON.stringify(buildDemoPlan(profile, locale), null, 1);
    for (let i = 0; i < text.length; i += chunkSize) {
      await sleep(delayMs, signal);
      yield text.slice(i, i + chunkSize);
    }
  };
}
