import { describe, expect, it } from "vitest";

import { buildDemoPlan } from "../src/ai/mock.js";
import { parsePartialJson, toPartialPlan } from "../src/ai/partial.js";
import { parseJsonObject } from "../src/lib/json.js";

const profile = {
  goal: "bulk",
  experience: "intermediate",
  daysPerWeek: 4,
  sessionLength: 60,
  equipment: "full_gym",
  split: "custom",
  injuries: null,
  healthConsent: false,
} as const;

describe("parsePartialJson", () => {
  it("returns undefined before any complete value", () => {
    expect(parsePartialJson("")).toBeUndefined();
    expect(parsePartialJson('{"overview": {"goa')).toBeUndefined();
  });

  it("never shows a half-written string", () => {
    const value = parsePartialJson('{"overview": {"goal": "Prise de mas');
    expect(value).toBeUndefined();
    const done = parsePartialJson('{"overview": {"goal": "Prise de masse", "split": "Haut');
    expect(done).toEqual({ overview: { goal: "Prise de masse" } });
  });

  it("keeps numbers only once they are terminated", () => {
    expect(parsePartialJson('{"a": [1, 2, 3')).toEqual({ a: [1, 2] });
    expect(parsePartialJson('{"a": [1, 2, 3]')).toEqual({ a: [1, 2, 3] });
  });

  it("handles braces and quotes inside strings", () => {
    expect(parsePartialJson('{"note": "a } b \\" c", "x": ')).toEqual({ note: 'a } b " c' });
  });

  it("ignores prose before the object", () => {
    expect(parsePartialJson('Voici le plan : {"a": "b"}')).toEqual({ a: "b" });
  });

  it("converges on the full plan as a real stream arrives", () => {
    const full = JSON.stringify(buildDemoPlan(profile), null, 1);
    let previousDays = 0;
    let previousExercises = 0;

    for (let i = 1; i <= full.length; i += 7) {
      const partial = toPartialPlan(parsePartialJson(full.slice(0, i)));
      if (!partial) continue;
      const days = partial.weeklySchedule.length;
      const exercises = partial.weeklySchedule.reduce((n, d) => n + d.exercises.length, 0);
      // The live view only ever grows: nothing disappears mid-stream.
      expect(days).toBeGreaterThanOrEqual(previousDays);
      expect(exercises).toBeGreaterThanOrEqual(previousExercises);
      previousDays = days;
      previousExercises = exercises;
    }

    const final = toPartialPlan(parsePartialJson(full))!;
    expect(final.weeklySchedule).toHaveLength(4);
    // 4 days with "custom" → upper / lower, so day one opens on the bench press.
    expect(final.weeklySchedule[0]).toMatchObject({ day: "Lundi", focus: "Haut du corps" });
    expect(final.weeklySchedule[0].exercises[0]).toMatchObject({
      name: "Développé couché",
      sets: "5",
      rpe: 8,
    });
  });
});

describe("parseJsonObject", () => {
  it("strips markdown fences and surrounding prose", () => {
    expect(parseJsonObject('Voici :\n```json\n{"a": 1}\n```\nBonne séance')).toEqual({ a: 1 });
  });

  it("repairs unquoted ranges and trailing commas", () => {
    expect(parseJsonObject('{"sets": 3-4, "list": [1, 2,],}')).toEqual({ sets: "3-4", list: [1, 2] });
  });

  it("throws when there is no object at all", () => {
    expect(() => parseJsonObject("désolé, je ne peux pas")).toThrow();
  });
});
