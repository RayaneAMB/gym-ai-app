import { Link } from "react-router-dom";
import {
  Building2,
  Cookie,
  Database,
  FileText,
  Gavel,
  HeartPulse,
  Lock,
  Scale,
  Server,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import { AI_PAID_TIER, HOSTS, PUBLISHER } from "../../lib/legal";
import { EmailLink, P, UL, type LegalBundle, type Section } from "./shared";

/**
 * Legal pages, English version. A translation for convenience: the French
 * text is the reference.
 */

const HOST_ROLES = ["Website and API", "Database (accounts, profiles, programs)"];
const DATA_REGION_EN = "European Union (Frankfurt)";

const link = "text-[var(--color-accent-fg)] underline underline-offset-2";

const MENTIONS: Section[] = [
  {
    id: "editeur",
    title: "Publisher",
    icon: UserCheck,
    body: (
      <>
        <P>
          GymAI is published by <strong>{PUBLISHER.name}</strong>, a private individual, on a
          non-professional basis.
        </P>
        <P>
          Contact: <EmailLink />
        </P>
        <P>Publication director: {PUBLISHER.name}.</P>
      </>
    ),
  },
  {
    id: "hebergement",
    title: "Hosting",
    icon: Server,
    body: (
      <ul className="mt-1 grid gap-3">
        {HOSTS.map((host, i) => (
          <li key={host.name} className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
            <p className="text-[13px] text-[var(--color-ink-subtle)]">{HOST_ROLES[i] ?? host.role}</p>
            <p className="font-semibold text-[var(--color-ink)]">{host.name}</p>
            <p className="text-[14px]">{host.address.replace("États-Unis", "United States").replace("données hébergées à Francfort", "data hosted in Frankfurt")}</p>
            <a href={host.url} target="_blank" rel="noreferrer" className={`text-[14px] ${link}`}>
              {host.url.replace("https://", "")}
            </a>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "sante",
    title: "Health notice",
    icon: HeartPulse,
    body: (
      <P>
        Programs are generated automatically and are not medical advice. See a health professional
        before starting a training program, especially if you have an injury or a medical
        condition. If you feel pain, stop the exercise.
      </P>
    ),
  },
  {
    id: "donnees",
    title: "Personal data",
    icon: ShieldCheck,
    body: (
      <P>
        How your data is handled is described in the{" "}
        <Link to="/confidentialite" className={link}>
          privacy policy
        </Link>
        .
      </P>
    ),
  },
];

const PRIVACY: Section[] = [
  {
    id: "responsable",
    title: "Data controller",
    icon: UserCheck,
    body: (
      <P>
        {PUBLISHER.name}, reachable at <EmailLink />, is responsible for processing your data on
        GymAI.
      </P>
    ),
  },
  {
    id: "donnees",
    title: "Data collected",
    icon: Database,
    body: (
      <UL>
        <li><strong>Account:</strong> email address, first name (optional), password (stored hashed, never readable).</li>
        <li><strong>Training profile:</strong> goal, level, training days and length, equipment, preferred structure.</li>
        <li><strong>Health data:</strong> injuries or limitations, only if you enter them and consent, along with the date of your consent.</li>
        <li><strong>Programs:</strong> every generated version, its date and the AI model used.</li>
        <li><strong>Technical data:</strong> the hosts' operating logs (IP address, date, page requested), kept by them for security.</li>
      </UL>
    ),
  },
  {
    id: "finalites",
    title: "Purposes and legal bases",
    icon: Scale,
    body: (
      <UL>
        <li><strong>Creating and managing your account, generating and displaying your program:</strong> performance of the contract (terms of use), GDPR article 6.1.b.</li>
        <li><strong>Tailoring the program to your injuries:</strong> your explicit consent, GDPR article 9.2.a. You can withdraw it at any time by clearing the field.</li>
        <li><strong>Security and abuse prevention</strong> (limits on generations and emails, logs): legitimate interest, GDPR article 6.1.f.</li>
      </UL>
    ),
  },
  {
    id: "destinataires",
    title: "Recipients and processors",
    icon: Users,
    body: (
      <>
        <P>Your data is never sold or used for advertising. It is processed by:</P>
        <UL>
          <li><strong>Neon</strong>: database (accounts, sessions, profiles, programs), hosted in the {DATA_REGION_EN} region. Passwords are stored hashed.</li>
          <li>
            <strong>Google (Gemini API), Google Ireland Limited</strong>: receives your training profile and, if
            you consented, your injuries, only while the program is being written. Your email and first name are
            never sent to it.{" "}
            {AI_PAID_TIER
              ? "The service uses the paid tier of the Gemini API, under which Google commits not to use this content to improve its products."
              : "The service currently uses the free tier of the Gemini API: under Google's terms, this content may be used to improve its products and be reviewed by people."}
          </li>
          <li><strong>Google (Gmail), Google Ireland Limited</strong>: sends the sign-up and password-reset emails from the service's contact address (receives your email address and the content of these emails).</li>
          <li><strong>Vercel</strong>: hosts the website and the API; your requests go through it.</li>
        </UL>
      </>
    ),
  },
  {
    id: "transferts",
    title: "Transfers outside the European Union",
    icon: Building2,
    body: (
      <P>
        Vercel and Neon are companies established outside the European Union. Any transfers are
        covered by the European Commission's standard contractual clauses and, where applicable, by
        the EU–US Data Privacy Framework.
      </P>
    ),
  },
  {
    id: "conservation",
    title: "Retention",
    icon: Database,
    body: (
      <P>
        Your data is kept as long as your account exists. When you delete it, your account, profile,
        injuries and every program are erased immediately; the host's technical backups are
        overwritten in their normal cycle. Clearing the injuries field deletes that data and the
        associated consent.
      </P>
    ),
  },
  {
    id: "droits",
    title: "Your rights",
    icon: ShieldCheck,
    body: (
      <>
        <P>
          You have the rights of access, rectification, erasure, portability, restriction and
          objection, as well as the right to withdraw your consent. From the app, in{" "}
          <em>Account settings → Data</em>, you can:
        </P>
        <UL>
          <li>download all your data as a JSON file;</li>
          <li>permanently delete your account and your data.</li>
        </UL>
        <P>
          For any other request, write to <EmailLink />. You will receive an answer within one
          month. You can also lodge a complaint with the CNIL, the French data protection authority (
          <a href="https://www.cnil.fr" target="_blank" rel="noreferrer" className={link}>cnil.fr</a>).
        </P>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    icon: Cookie,
    body: (
      <P>
        GymAI uses no advertising cookies and no audience measurement. Your browser only keeps your
        sign-in session and your theme and language choices (local storage), which the site needs to
        work: no consent is therefore required. Fonts are served by the site itself, without any
        third-party call.
      </P>
    ),
  },
  {
    id: "securite",
    title: "Security",
    icon: Lock,
    body: (
      <P>
        Traffic is encrypted (HTTPS), passwords are hashed, IP addresses used for rate limits are
        stored hashed, and each user can only access their own data, which is enforced down to the
        database.
      </P>
    ),
  },
  {
    id: "age",
    title: "Minimum age",
    icon: UserCheck,
    body: <P>The service is reserved for people aged 15 or over.</P>,
  },
];

const TERMS: Section[] = [
  {
    id: "objet",
    title: "Purpose",
    icon: FileText,
    body: (
      <P>
        These terms govern the use of GymAI, a free service that generates training programs from
        the information you provide. Creating an account means accepting them.
      </P>
    ),
  },
  {
    id: "acces",
    title: "Access and account",
    icon: UserCheck,
    body: (
      <UL>
        <li>The service is reserved for people aged 15 or over.</li>
        <li>You agree to provide a valid email address and to keep your password confidential.</li>
        <li>You are responsible for the accuracy of the information you enter, which determines your program.</li>
      </UL>
    ),
  },
  {
    id: "sante",
    title: "Health and limits of the service",
    icon: HeartPulse,
    body: (
      <>
        <P>
          Programs are written automatically by an artificial intelligence, which can make mistakes.
          They do not replace the advice of a doctor, a physiotherapist or a qualified coach.
        </P>
        <UL>
          <li>See a health professional before starting, especially if you have an injury, a medical condition or are pregnant.</li>
          <li>Adapt the loads to how you feel and stop immediately if you feel pain.</li>
          <li>You train at your own risk.</li>
        </UL>
      </>
    ),
  },
  {
    id: "usage",
    title: "Acceptable use",
    icon: ShieldCheck,
    body: (
      <P>
        You may not disrupt the service, get around its usage limits, automate it at scale or access
        other users' data. In case of abuse, the account concerned may be suspended.
      </P>
    ),
  },
  {
    id: "responsabilite",
    title: "Liability",
    icon: Scale,
    body: (
      <P>
        The service is provided free of charge and as is, with no guarantee of continuous
        availability. To the extent permitted by law, the publisher cannot be held liable for the
        consequences of following a program, or for an interruption of the service.
      </P>
    ),
  },
  {
    id: "fin",
    title: "Deleting your account",
    icon: Database,
    body: (
      <P>
        You can delete your account at any time from <em>Account settings → Data</em>. All your data
        is then erased.
      </P>
    ),
  },
  {
    id: "modifications",
    title: "Changes",
    icon: FileText,
    body: <P>These terms may change. If there is a significant change, you will be told in the app.</P>,
  },
  {
    id: "droit",
    title: "Governing law",
    icon: Gavel,
    body: (
      <P>
        These terms are governed by French law. In case of dispute, an amicable solution will be
        sought first; failing that, the French courts have jurisdiction. Contact: <EmailLink />.
      </P>
    ),
  },
];

const legalEn: LegalBundle = {
  updatedLabel: "Last updated",
  questionLabel: "A question?",
  tocLabel: "Contents",
  docs: {
    mentions: {
      title: "Legal notice",
      intro: "Who publishes GymAI, and who hosts it.",
      sections: MENTIONS,
    },
    privacy: {
      title: "Privacy policy",
      intro: "What data GymAI collects, why, who it is shared with, and how to exercise your rights.",
      sections: PRIVACY,
    },
    terms: {
      title: "Terms of use",
      intro: "The rules for using the service, and its limits.",
      sections: TERMS,
    },
  },
};

export default legalEn;
