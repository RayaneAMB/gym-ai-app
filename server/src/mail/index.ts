import type { Config } from "../config.js";
import { log } from "../lib/logger.js";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface Mailer {
  /** "brevo", "mailpit" or "console": shown at startup. */
  name: string;
  send(mail: Mail): Promise<void>;
}

/**
 * Brevo in production, the local Mailpit inbox in development, and the console
 * as a last resort, so sign-up always works on a laptop.
 */
export function createMailer(config: Config, fetchImpl: typeof fetch = fetch): Mailer {
  const from = { email: config.MAIL_FROM_EMAIL, name: config.MAIL_FROM_NAME };

  if (config.BREVO_API_KEY) {
    const apiKey = config.BREVO_API_KEY;
    return {
      name: "brevo",
      async send(mail) {
        const response = await fetchImpl("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({
            sender: from,
            to: [{ email: mail.to }],
            subject: mail.subject,
            htmlContent: mail.html,
            textContent: mail.text,
          }),
        });
        if (!response.ok) {
          const body = await response.text().catch(() => "");
          throw new Error(`Brevo a refusé l'envoi (${response.status}) ${body.slice(0, 200)}`);
        }
      },
    };
  }

  if (config.MAILPIT_URL) {
    const base = config.MAILPIT_URL.replace(/\/+$/, "");
    return {
      name: "mailpit",
      async send(mail) {
        const response = await fetchImpl(`${base}/api/v1/send`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            From: { Email: from.email, Name: from.name },
            To: [{ Email: mail.to }],
            Subject: mail.subject,
            HTML: mail.html,
            Text: mail.text,
          }),
        });
        if (!response.ok) throw new Error(`Mailpit a refusé l'envoi (${response.status})`);
      },
    };
  }

  return {
    name: "console",
    async send(mail) {
      log.info(`E-mail (non envoyé) à ${mail.to} : ${mail.subject}\n${mail.text}`);
    },
  };
}
