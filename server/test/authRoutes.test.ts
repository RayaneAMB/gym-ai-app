import request from "supertest";
import { describe, expect, it, vi } from "vitest";

import { createApp } from "../src/app.js";
import type { AiService } from "../src/ai/index.js";
import type { AuthRouteDeps } from "../src/http/authRoutes.js";
import { fakeAccounts, fakeEmails, memoryRepo } from "./helpers.js";

const ai = { demo: true, models: [], idleTimeoutMs: 1, totalTimeoutMs: 1, streamerFor: () => async function* () {} } as unknown as AiService;

function setup(overrides: Partial<AuthRouteDeps> = {}) {
  const emails = fakeEmails(overrides);
  const accounts = fakeAccounts(emails.mailer);
  const app = createApp({
    allowedOrigins: ["https://gymai.example"],
    isProduction: true,
    repo: memoryRepo(),
    ai,
    accounts,
    authHandler: async (_req, res) => {
      res.statusCode = 404;
      res.end();
    },
    emails: emails.deps,
  });
  return { app, accounts, ...emails };
}

const signUp = (n: number) => ({
  email: `athlete${n}@example.test`,
  password: "a-strong-password",
  name: "Alex",
  acceptedTerms: true,
  termsVersion: "2026-12-02",
});

describe("POST /api/auth/sign-up", () => {
  it("creates the account and e-mails a confirmation link", async () => {
    const { app, sent, accounts } = setup();
    const res = await request(app).post("/api/auth/sign-up").send({ ...signUp(1), locale: "en" });
    expect(res.status).toBe(202);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ to: "athlete1@example.test", subject: "confirm" });
    expect(vi.mocked(accounts.signUp).mock.calls[0][0]).toMatchObject({
      email: "athlete1@example.test",
      name: "Alex",
      termsVersion: "2026-12-02",
      locale: "en",
      callbackURL: "/onboarding",
    });
  });

  it("refuses a sign-up without accepting the terms", async () => {
    const { app, sent } = setup();
    const res = await request(app).post("/api/auth/sign-up").send({ ...signUp(1), acceptedTerms: false });
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  it("never reveals that an address is already registered", async () => {
    const { app, sent } = setup();
    const res = await request(app).post("/api/auth/sign-up").send({ ...signUp(1), email: "taken@example.test" });
    expect(res.status).toBe(202);
    expect(sent[0].subject).toBe("Vous avez déjà un compte GymAI");
  });

  it("allows 8 e-mail requests per IP per day, then blocks until midnight", async () => {
    const { app, sent } = setup();
    for (let i = 0; i < 8; i++) {
      expect((await request(app).post("/api/auth/sign-up").send(signUp(i))).status).toBe(202);
    }
    const ninth = await request(app).post("/api/auth/sign-up").send(signUp(9));
    expect(ninth.status).toBe(429);
    expect(ninth.body.code).toBe("IP_EMAIL_LIMIT");
    expect(Number(ninth.headers["retry-after"])).toBeGreaterThan(0);
    expect(sent).toHaveLength(8);
  });

  it("stops every e-mail once the daily quota is used up", async () => {
    const { app, sent } = setup({ dailyEmailLimit: 3, ipDailyLimit: 100 });
    for (let i = 0; i < 3; i++) await request(app).post("/api/auth/sign-up").send(signUp(i));
    const res = await request(app).post("/api/auth/sign-up").send(signUp(4));
    expect(res.status).toBe(429);
    expect(res.body.code).toBe("DAILY_EMAIL_LIMIT");
    const recover = await request(app).post("/api/auth/recover").send({ email: "taken@example.test" });
    expect(recover.status).toBe(429);
    expect(sent).toHaveLength(3);
  });

  it("gives the quota back when the e-mail could not be sent", async () => {
    let fail = true;
    const { app } = setup({
      dailyEmailLimit: 1,
      ipDailyLimit: 100,
      mailer: {
        name: "flaky",
        send: async () => {
          if (fail) throw new Error("provider down");
        },
      },
    });
    expect((await request(app).post("/api/auth/sign-up").send(signUp(1))).status).toBe(502);
    fail = false;
    // The failed attempt did not use up the only e-mail of the day.
    expect((await request(app).post("/api/auth/sign-up").send(signUp(2))).status).toBe(202);
  });
});

describe("unconfirmed addresses", () => {
  it("signing up again sends a fresh confirmation link", async () => {
    const { app, sent } = setup();
    const res = await request(app).post("/api/auth/sign-up").send({ ...signUp(1), email: "pending@example.test" });
    expect(res.status).toBe(202);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("pending@example.test");
  });
});

describe("POST /api/auth/recover", () => {
  it("e-mails a reset link to a registered address", async () => {
    const { app, sent } = setup();
    const res = await request(app).post("/api/auth/recover").send({ email: "Taken@Example.test" });
    expect(res.status).toBe(202);
    expect(sent[0]).toMatchObject({ to: "taken@example.test", subject: "reset" });
  });

  it("answers the same for an unknown address, without sending or spending quota", async () => {
    const { app, sent } = setup({ dailyEmailLimit: 1, ipDailyLimit: 100 });
    const res = await request(app).post("/api/auth/recover").send({ email: "nobody@example.test" });
    expect(res.status).toBe(202);
    expect(sent).toHaveLength(0);
    // The daily e-mail is still available.
    expect((await request(app).post("/api/auth/sign-up").send(signUp(1))).status).toBe(202);
  });
});
