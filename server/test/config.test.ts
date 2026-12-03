import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";
import { createMailer } from "../src/mail/index.js";

const base = {
  DATABASE_URL: "postgres://user:pass@localhost:5432/db",
  BETTER_AUTH_SECRET: "x".repeat(32),
};
const production = { ...base, NODE_ENV: "production", AI_API_KEY: "key" };

describe("e-mail configuration", () => {
  it("refuses production without a way to send e-mails", () => {
    expect(() => loadConfig(production)).toThrow(/SMTP_USER et SMTP_PASS/);
  });

  it("accepts a Gmail account in production and sends from its address", () => {
    const config = loadConfig({ ...production, SMTP_USER: "me@gmail.com", SMTP_PASS: "abcd efgh ijkl mnop" });
    expect(config.SMTP_PASS).toBe("abcdefghijklmnop");
    expect(config.SMTP_HOST).toBe("smtp.gmail.com");
    expect(config.SMTP_PORT).toBe(465);
    expect(config.MAIL_FROM_EMAIL).toBe("me@gmail.com");
    expect(createMailer(config).name).toBe("smtp");
  });

  it("keeps an explicit sender address", () => {
    const config = loadConfig({
      ...base,
      SMTP_USER: "me@gmail.com",
      SMTP_PASS: "secret",
      MAIL_FROM_EMAIL: "alias@gmail.com",
    });
    expect(config.MAIL_FROM_EMAIL).toBe("alias@gmail.com");
  });

  it("rejects a user without a password", () => {
    expect(() => loadConfig({ ...base, SMTP_USER: "me@gmail.com" })).toThrow(/vont ensemble/);
  });

  it("still accepts Brevo in production", () => {
    const config = loadConfig({ ...production, BREVO_API_KEY: "xkeysib-test" });
    expect(createMailer(config).name).toBe("brevo");
  });
});
