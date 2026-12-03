import request from "supertest";
import { describe, expect, it, vi } from "vitest";

import { createDemoStreamer } from "../src/ai/mock.js";
import type { AiService } from "../src/ai/index.js";
import { createApp } from "../src/app.js";
import type { TrainingProfile } from "../src/domain/profile.js";
import { fakeAccounts, fakeEmails, memoryRepo } from "./helpers.js";

const ALICE = "00000000-0000-4000-8000-00000000000a";
const BOB = "00000000-0000-4000-8000-00000000000b";

const ai: AiService = {
  demo: true,
  models: ["demo"],
  idleTimeoutMs: 1_000,
  totalTimeoutMs: 5_000,
  streamerFor: (profile) => createDemoStreamer(profile, "fr", { chunkSize: 60, delayMs: 0 }),
};

function setup() {
  const repo = memoryRepo();
  const emails = fakeEmails();
  const accounts = fakeAccounts(emails.mailer, [ALICE, BOB]);
  const app = createApp({
    allowedOrigins: ["https://gymai.example"],
    isProduction: true,
    repo,
    ai,
    // The bearer token *is* the user id here; real sessions are covered by the end-to-end check.
    accounts,
    authHandler: async (_req, res) => {
      res.statusCode = 404;
      res.end();
    },
    emails: emails.deps,
  });
  return { app, repo, deleteAccount: accounts.deleteUser };
}

const PROFILE: TrainingProfile = {
  goal: "cut",
  experience: "beginner",
  daysPerWeek: 3,
  sessionLength: 45,
  equipment: "bodyweight",
  split: "custom",
  injuries: "Genou droit fragile",
  healthConsent: true,
};

function events(body: string) {
  return body
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as { type: string; [k: string]: unknown });
}

describe("API", () => {
  it("reports health", async () => {
    const { app } = setup();
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: "ok", ai: "demo" });
  });

  it("requires a valid session on every /api route", async () => {
    const { app } = setup();
    for (const path of ["/api/profile", "/api/plan/current", "/api/plan/history"]) {
      expect((await request(app).get(path)).status).toBe(401);
      const bad = await request(app).get(path).set("authorization", "Bearer forged");
      expect(bad.status).toBe(401);
      expect(bad.body.code).toBe("SESSION_EXPIRED");
    }
  });

  it("saves and returns the caller's profile, and validates it", async () => {
    const { app } = setup();
    const auth = { authorization: `Bearer ${ALICE}` };

    expect((await request(app).get("/api/profile").set(auth)).status).toBe(204);

    const bad = await request(app)
      .put("/api/profile")
      .set(auth)
      .send({ ...PROFILE, daysPerWeek: 9 });
    expect(bad.status).toBe(400);
    expect(bad.body.details[0].field).toBe("daysPerWeek");

    const saved = await request(app).put("/api/profile").set(auth).send(PROFILE);
    expect(saved.status).toBe(200);
    expect((await request(app).get("/api/profile").set(auth)).body).toEqual(PROFILE);
  });

  it("refuses injury notes without explicit health-data consent", async () => {
    const { app } = setup();
    const auth = { authorization: `Bearer ${ALICE}` };
    const res = await request(app)
      .put("/api/profile")
      .set(auth)
      .send({ ...PROFILE, healthConsent: false });
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe("healthConsent");

    // Without injuries, no consent is needed.
    const ok = await request(app)
      .put("/api/profile")
      .set(auth)
      .send({ ...PROFILE, injuries: null, healthConsent: false });
    expect(ok.status).toBe(200);
  });

  it("exports everything stored about the caller as a JSON download", async () => {
    const { app } = setup();
    const auth = { authorization: `Bearer ${ALICE}` };
    await request(app).put("/api/profile").set(auth).send(PROFILE);
    await request(app).post("/api/plan/generate").set(auth);

    const res = await request(app).get("/api/account/export").set(auth);
    expect(res.status).toBe(200);
    expect(res.headers["content-disposition"]).toMatch(/attachment; filename="gymai-mes-donnees-/);
    expect(res.body.account.id).toBe(ALICE);
    expect(res.body.profile.injuries).toBe(PROFILE.injuries);
    expect(res.body.plans).toHaveLength(1);

    const bob = await request(app).get("/api/account/export").set("authorization", `Bearer ${BOB}`);
    expect(bob.body.profile).toBeNull();
    expect(bob.body.plans).toEqual([]);
  });

  it("refuses to generate before a profile exists", async () => {
    const { app } = setup();
    const res = await request(app).post("/api/plan/generate").set("authorization", `Bearer ${ALICE}`);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("PROFILE_REQUIRED");
  });

  it("streams a generation and stores it as the next version", async () => {
    const { app } = setup();
    const auth = { authorization: `Bearer ${ALICE}` };
    await request(app).put("/api/profile").set(auth).send(PROFILE);

    const res = await request(app).post("/api/plan/generate").set(auth);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("application/x-ndjson");

    const stream = events(res.text);
    expect(stream[0]).toMatchObject({ type: "start", demo: true });
    expect(stream.filter((e) => e.type === "partial").length).toBeGreaterThan(2);
    const done = stream.at(-1)!;
    expect(done.type).toBe("done");
    expect(done.plan).toMatchObject({ version: 1, model: "demo" });

    await request(app).post("/api/plan/generate").set(auth);
    const current = await request(app).get("/api/plan/current").set(auth);
    expect(current.body.version).toBe(2);
    expect(current.body.plan.weeklySchedule).toHaveLength(3);
  });

  it("never shows one athlete another athlete's data", async () => {
    const { app } = setup();
    await request(app).put("/api/profile").set("authorization", `Bearer ${ALICE}`).send(PROFILE);
    await request(app).post("/api/plan/generate").set("authorization", `Bearer ${ALICE}`);

    const bob = { authorization: `Bearer ${BOB}` };
    expect((await request(app).get("/api/profile").set(bob)).status).toBe(204);
    expect((await request(app).get("/api/plan/current").set(bob)).status).toBe(204);
    expect((await request(app).get("/api/plan/history").set(bob)).body).toEqual([]);
  });

  it("deletes the caller's account, and only the caller's", async () => {
    const { app, deleteAccount } = setup();
    const res = await request(app)
      .delete("/api/account")
      .set("authorization", `Bearer ${ALICE}`)
      // A body naming someone else must be ignored.
      .send({ userId: BOB });
    expect(res.status).toBe(204);
    expect(deleteAccount).toHaveBeenCalledWith(ALICE);
  });

  it("blocks unknown browser origins in production", async () => {
    const { app } = setup();
    const res = await request(app).get("/health").set("origin", "https://evil.example");
    expect(res.status).toBe(403);
    const ok = await request(app).get("/health").set("origin", "https://gymai.example");
    expect(ok.headers["access-control-allow-origin"]).toBe("https://gymai.example");
  });

  it("allows a page served from the API's own domain, whichever it is", async () => {
    const { app } = setup();
    const same = await request(app)
      .get("/health")
      .set("x-forwarded-host", "gym-ai-other.vercel.app")
      .set("origin", "https://gym-ai-other.vercel.app");
    expect(same.status).toBe(200);
    expect(same.headers["access-control-allow-origin"]).toBe("https://gym-ai-other.vercel.app");

    const foreign = await request(app)
      .get("/health")
      .set("x-forwarded-host", "gym-ai-other.vercel.app")
      .set("origin", "https://evil.example");
    expect(foreign.status).toBe(403);
    expect(foreign.body.code).toBe("ORIGIN_NOT_ALLOWED");
  });

  it("answers malformed JSON with a 400, not a 500", async () => {
    const { app } = setup();
    const res = await request(app)
      .put("/api/profile")
      .set("authorization", `Bearer ${ALICE}`)
      .set("content-type", "application/json")
      .send("{not json");
    expect(res.status).toBe(400);
    expect(res.body.code).toBe("INVALID_JSON");
  });
});
