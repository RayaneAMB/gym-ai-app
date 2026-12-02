import type { Locale } from "../domain/locale.js";
import type { TrainingProfile } from "../domain/profile.js";

export const SYSTEM_PROMPT = [
  "Tu es un préparateur physique expert qui conçoit des programmes d'entraînement.",
  "Tu réponds EXCLUSIVEMENT avec un objet JSON valide, sans texte d'introduction,",
  "sans commentaire et sans balise markdown. Ta réponse commence par { et finit par }.",
].join(" ");

const GOAL_LABELS: Record<TrainingProfile["goal"], string> = {
  bulk: "prise de masse musculaire",
  cut: "perte de gras en préservant le muscle",
  recomp: "recomposition corporelle",
  strength: "développement de la force maximale",
  endurance: "endurance et condition physique",
  maintain: "maintien de la forme actuelle",
};

const EXPERIENCE_LABELS: Record<TrainingProfile["experience"], string> = {
  beginner: "débutant (moins d'un an de pratique)",
  intermediate: "intermédiaire (1 à 3 ans de pratique)",
  advanced: "avancé (plus de 3 ans)",
};

const EQUIPMENT_LABELS: Record<TrainingProfile["equipment"], string> = {
  full_gym: "salle de sport complète (machines, barres, haltères, poulies)",
  home_gym: "home gym (rack, barre, disques, banc, haltères réglables)",
  dumbbells: "haltères uniquement",
  bodyweight: "poids du corps uniquement, sans matériel",
};

const SPLIT_LABELS: Record<TrainingProfile["split"], string> = {
  full_body: "full body",
  upper_lower: "haut / bas",
  push_pull_legs: "push / pull / jambes",
  custom: "l'organisation que tu juges la plus adaptée à ce profil",
};

/** Session length drives how much volume actually fits in a workout. */
function exercisesPerSession(sessionLength: number): string {
  if (sessionLength <= 30) return "3 à 4";
  if (sessionLength <= 45) return "4 à 5";
  if (sessionLength <= 60) return "5 à 6";
  return "6 à 8";
}

const LANGUAGE: Record<Locale, { name: string; days: string; example: string }> = {
  fr: { name: "français", days: "Lundi, Mardi…", example: "Lundi" },
  en: { name: "anglais (English)", days: "Monday, Tuesday…", example: "Monday" },
};

export function buildPrompt(profile: TrainingProfile, locale: Locale = "fr"): string {
  const lang = LANGUAGE[locale];
  const injuries = profile.injuries
    ? `- Blessures ou limitations à respecter impérativement : ${profile.injuries}`
    : "- Aucune blessure signalée";

  return `Conçois un programme d'entraînement hebdomadaire pour cet athlète :

- Objectif : ${GOAL_LABELS[profile.goal]}
- Niveau : ${EXPERIENCE_LABELS[profile.experience]}
- Fréquence : ${profile.daysPerWeek} séances par semaine
- Durée par séance : ${profile.sessionLength} minutes
- Matériel disponible : ${EQUIPMENT_LABELS[profile.equipment]}
- Organisation souhaitée : ${SPLIT_LABELS[profile.split]}
${injuries}

Contraintes :
- Exactement ${profile.daysPerWeek} séances dans "weeklySchedule", réparties avec des jours de repos cohérents.
- ${exercisesPerSession(profile.sessionLength)} exercices par séance, compatibles avec ${profile.sessionLength} minutes.
- RPE cible entre 6 et 9, cohérent avec le niveau.
- Uniquement des exercices réalisables avec le matériel indiqué.
${profile.injuries ? `- Exclus tout mouvement qui aggraverait : ${profile.injuries}.` : ""}
- 1 à 2 alternatives par exercice.
- Tout le contenu (exercices, consignes, jours, notes) est rédigé en ${lang.name}, de façon concise.

Structure JSON attendue, dans cet ordre :

{
  "overview": {
    "goal": "objectif reformulé en quelques mots",
    "split": "nom de l'organisation choisie",
    "frequency": "${profile.daysPerWeek} séances par semaine",
    "notes": "2 à 3 phrases de conseils clés"
  },
  "weeklySchedule": [
    {
      "day": "${lang.example}",
      "focus": "groupes musculaires ciblés",
      "exercises": [
        {
          "name": "Nom de l'exercice",
          "sets": "4",
          "reps": "6-8",
          "rest": "2 min",
          "rpe": 8,
          "notes": "consigne technique courte",
          "alternatives": ["Alternative 1", "Alternative 2"]
        }
      ]
    }
  ],
  "progression": "2 à 3 phrases sur la progression semaine après semaine"
}

Règles de format strictes :
- "day" est un jour de la semaine en ${lang.name} (${lang.days}).
- "sets", "reps" et "rest" sont TOUJOURS des chaînes de caractères.
- "rpe" est TOUJOURS un nombre entier unique, jamais une plage.
- Uniquement le JSON, sans markdown ni texte autour.`;
}
