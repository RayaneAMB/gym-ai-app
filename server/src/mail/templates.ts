import type { Locale } from "../domain/locale.js";
import type { Mail } from "./index.js";

/**
 * Transactional e-mails, in French or English. Table-based HTML with inline
 * styles: that is still what renders reliably across Gmail, Outlook and
 * Apple Mail.
 */

function escape(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const FALLBACK: Record<Locale, string> = {
  fr: "Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :",
  en: "If the button doesn't work, copy this link into your browser:",
};

function layout(
  locale: Locale,
  { title, intro, button, link, outro }: { title: string; intro: string; button: string; link: string; outro: string },
) {
  const href = escape(link);
  return `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escape(title)}</title></head>
<body style="margin:0;background:#f5f5f2;font-family:Arial,Helvetica,sans-serif;color:#0c0c0e">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f2;padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e3e3de;border-radius:16px">
<tr><td style="padding:32px 32px 8px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="background:#ccff00;border-radius:8px;width:32px;height:32px;text-align:center;font-weight:bold;font-size:14px;color:#0a0a0c">G</td>
<td style="padding-left:10px;font-weight:bold;font-size:18px;letter-spacing:-0.5px">GymAI</td>
</tr></table>
</td></tr>
<tr><td style="padding:16px 32px 0">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.2">${escape(title)}</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3b3b42">${escape(intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#ccff00;border-radius:10px">
<a href="${href}" style="display:inline-block;padding:14px 24px;font-size:15px;font-weight:bold;color:#0a0a0c;text-decoration:none">${escape(button)}</a>
</td></tr></table>
<p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5f5f68">${escape(FALLBACK[locale])}<br><a href="${href}" style="color:#4a6800;word-break:break-all">${href}</a></p>
</td></tr>
<tr><td style="padding:24px 32px 32px">
<p style="margin:0;padding-top:20px;border-top:1px solid #e3e3de;font-size:12px;line-height:1.6;color:#8a8a92">${escape(outro)}</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function build(to: string, locale: Locale, subject: string, parts: { title: string; intro: string; button: string; outro: string }, link: string): Mail {
  return {
    to,
    subject,
    html: layout(locale, { ...parts, link }),
    text: `${parts.intro}\n\n${link}\n\n${parts.outro}`,
  };
}

export function confirmEmail(to: string, link: string, locale: Locale = "fr", name?: string): Mail {
  if (locale === "en") {
    return build(to, locale, "Confirm your email address", {
      title: "Confirm your address",
      intro: `${name ? `Hi ${name}, ` : "Hi, "}just one step left: confirm your email address to activate your account and create your program.`,
      button: "Confirm my address",
      outro: "This link is valid for 24 hours. If you didn't sign up, ignore this email: no account will be activated.",
    }, link);
  }
  return build(to, locale, "Confirmez votre adresse e-mail", {
    title: "Confirmez votre adresse",
    intro: `${name ? `Bonjour ${name}, ` : "Bonjour, "}il ne reste qu'une étape : confirmez votre adresse e-mail pour activer votre compte et créer votre programme.`,
    button: "Confirmer mon adresse",
    outro: "Ce lien est valable 24 heures. Si vous n'êtes pas à l'origine de cette inscription, ignorez cet e-mail : aucun compte ne sera activé.",
  }, link);
}

export function alreadyRegisteredEmail(to: string, link: string, locale: Locale = "fr"): Mail {
  if (locale === "en") {
    return build(to, locale, "You already have a GymAI account", {
      title: "You already have an account",
      intro: "Someone (probably you) tried to create an account with this address, but it already has one. Sign in, or choose a new password if you forgot it.",
      button: "Sign in",
      outro: "If this wasn't you, ignore this email: your account hasn't changed.",
    }, link);
  }
  return build(to, locale, "Vous avez déjà un compte GymAI", {
    title: "Vous avez déjà un compte",
    intro: "Quelqu'un (vous, sans doute) a voulu créer un compte avec cette adresse, mais elle en possède déjà un. Connectez-vous, ou choisissez un nouveau mot de passe si vous l'avez oublié.",
    button: "Me connecter",
    outro: "Si ce n'est pas vous, ignorez cet e-mail : votre compte n'a pas été modifié.",
  }, link);
}

export function resetPasswordEmail(to: string, link: string, locale: Locale = "fr"): Mail {
  if (locale === "en") {
    return build(to, locale, "Choose a new password", {
      title: "New password",
      intro: "You asked to change your password. Open this link to choose a new one.",
      button: "Choose a password",
      outro: "This link is valid for one hour. If you didn't ask for anything, ignore this email: your current password still works.",
    }, link);
  }
  return build(to, locale, "Choisissez un nouveau mot de passe", {
    title: "Nouveau mot de passe",
    intro: "Vous avez demandé à changer votre mot de passe. Ouvrez ce lien pour en choisir un nouveau.",
    button: "Choisir un mot de passe",
    outro: "Ce lien est valable une heure. Si vous n'avez rien demandé, ignorez cet e-mail : votre mot de passe actuel reste valable.",
  }, link);
}
