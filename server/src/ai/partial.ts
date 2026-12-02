/**
 * Turns the JSON a model has written *so far* into something the UI can draw.
 *
 * While streaming, the text is almost never valid JSON. Rather than guess, we
 * track "safe cut points" — places where a complete value has just ended — and
 * parse the text up to the last one, closing whatever objects and arrays are
 * still open. A value is only shown once it is complete, so the UI never
 * flashes half a word or a half-typed number.
 */

type Container = "{" | "[";

interface CutPoint {
  index: number;
  stack: Container[];
}

export function parsePartialJson(text: string): unknown | undefined {
  const start = text.indexOf("{");
  if (start === -1) return undefined;

  const stack: Container[] = [];
  // For each open object: true while the next string is a key.
  const expectKey: boolean[] = [];
  let inString = false;
  let escaped = false;
  let last: CutPoint | null = null;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') {
        inString = false;
        const isKey = stack.at(-1) === "{" && expectKey.at(-1);
        if (!isKey) last = { index: i + 1, stack: [...stack] };
      }
      continue;
    }

    switch (ch) {
      case '"':
        inString = true;
        break;
      case "{":
        stack.push("{");
        expectKey.push(true);
        break;
      case "[":
        stack.push("[");
        expectKey.push(false);
        break;
      case "}":
      case "]":
        stack.pop();
        expectKey.pop();
        if (stack.length === 0) {
          // The whole document is complete.
          return safeParse(text.slice(start, i + 1));
        }
        last = { index: i + 1, stack: [...stack] };
        break;
      case ":":
        expectKey[expectKey.length - 1] = false;
        break;
      case ",":
        // A comma always follows a complete value: cut just before it.
        last = { index: i, stack: [...stack] };
        if (stack.at(-1) === "{") expectKey[expectKey.length - 1] = true;
        break;
    }
  }

  if (!last) return undefined;
  const closers = last.stack
    .slice()
    .reverse()
    .map((c) => (c === "{" ? "}" : "]"))
    .join("");
  return safeParse(text.slice(start, last.index) + closers);
}

function safeParse(text: string): unknown | undefined {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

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

const text = (v: unknown) =>
  typeof v === "string" || typeof v === "number" ? String(v).trim() || undefined : undefined;

/** Picks out only the fields the live view draws, tolerating any missing piece. */
export function toPartialPlan(value: unknown): PartialPlan | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  const overview = (raw.overview ?? {}) as Record<string, unknown>;
  const days = Array.isArray(raw.weeklySchedule) ? raw.weeklySchedule : [];

  const weeklySchedule: PartialDay[] = [];
  for (const d of days) {
    if (!d || typeof d !== "object") continue;
    const day = d as Record<string, unknown>;
    const name = text(day.day);
    if (!name) continue;
    const list = Array.isArray(day.exercises) ? day.exercises : [];
    weeklySchedule.push({
      day: name,
      focus: text(day.focus),
      exercises: list.flatMap((e) => {
        if (!e || typeof e !== "object") return [];
        const ex = e as Record<string, unknown>;
        const exName = text(ex.name);
        if (!exName) return [];
        const rpe = Number(String(ex.rpe ?? "").match(/\d+/)?.[0]);
        return [
          {
            name: exName,
            sets: text(ex.sets),
            reps: text(ex.reps),
            rest: text(ex.rest),
            rpe: Number.isFinite(rpe) ? rpe : undefined,
          },
        ];
      }),
    });
  }

  return {
    overview: { goal: text(overview.goal), split: text(overview.split) },
    weeklySchedule,
  };
}
