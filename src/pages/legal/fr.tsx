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

import { AI_PAID_TIER, DATA_REGION, HOSTS, PUBLISHER } from "../../lib/legal";
import { EmailLink, P, UL, type LegalBundle, type Section } from "./shared";

/** Legal pages, French version (the reference text). */

const MENTIONS: Section[] = [
  {
    id: "editeur",
    title: "Éditeur du site",
    icon: UserCheck,
    body: (
      <>
        <P>
          Le site GymAI est édité par <strong>{PUBLISHER.name}</strong>, {PUBLISHER.status}.
        </P>
        <P>
          Contact : <EmailLink />
        </P>
        <P>Directeur de la publication : {PUBLISHER.name}.</P>
      </>
    ),
  },
  {
    id: "hebergement",
    title: "Hébergement",
    icon: Server,
    body: (
      <ul className="mt-1 grid gap-3">
        {HOSTS.map((host) => (
          <li key={host.name} className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
            <p className="text-[13px] text-[var(--color-ink-subtle)]">{host.role}</p>
            <p className="font-semibold text-[var(--color-ink)]">{host.name}</p>
            <p className="text-[14px]">{host.address}</p>
            <a href={host.url} target="_blank" rel="noreferrer" className="text-[14px] text-[var(--color-accent-fg)] underline underline-offset-2">
              {host.url.replace("https://", "")}
            </a>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "sante",
    title: "Avertissement santé",
    icon: HeartPulse,
    body: (
      <P>
        Les programmes sont générés automatiquement et ne constituent pas un avis médical. Consultez
        un professionnel de santé avant de commencer un entraînement, en particulier en cas de
        blessure ou de pathologie. En cas de douleur, arrêtez l'exercice.
      </P>
    ),
  },
  {
    id: "donnees",
    title: "Données personnelles",
    icon: ShieldCheck,
    body: (
      <P>
        Le traitement de vos données est décrit dans la{" "}
        <Link to="/confidentialite" className="text-[var(--color-accent-fg)] underline underline-offset-2">
          politique de confidentialité
        </Link>
        .
      </P>
    ),
  },
];

const PRIVACY: Section[] = [
  {
    id: "responsable",
    title: "Responsable du traitement",
    icon: UserCheck,
    body: (
      <P>
        {PUBLISHER.name}, joignable à l'adresse <EmailLink />, est responsable du traitement de vos
        données sur GymAI.
      </P>
    ),
  },
  {
    id: "donnees",
    title: "Données collectées",
    icon: Database,
    body: (
      <UL>
        <li><strong>Compte :</strong> adresse e-mail, prénom (facultatif), mot de passe (stocké chiffré par hachage, jamais lisible).</li>
        <li><strong>Profil sportif :</strong> objectif, niveau, jours et durée d'entraînement, matériel, organisation souhaitée.</li>
        <li><strong>Données de santé :</strong> blessures ou limitations, uniquement si vous les indiquez et y consentez, avec la date de votre accord.</li>
        <li><strong>Programmes :</strong> chaque version générée, sa date et le modèle d'IA utilisé.</li>
        <li><strong>Données techniques :</strong> journaux de fonctionnement des hébergeurs (adresse IP, date, page demandée), conservés par eux pour la sécurité.</li>
      </UL>
    ),
  },
  {
    id: "finalites",
    title: "Finalités et bases légales",
    icon: Scale,
    body: (
      <UL>
        <li><strong>Créer et gérer votre compte, générer et afficher votre programme :</strong> exécution du contrat (conditions d'utilisation), article 6.1.b du RGPD.</li>
        <li><strong>Adapter le programme à vos blessures :</strong> votre consentement explicite, article 9.2.a du RGPD. Vous pouvez le retirer à tout moment en effaçant le champ.</li>
        <li><strong>Sécurité et prévention des abus</strong> (limitation du nombre de générations, journaux) : intérêt légitime, article 6.1.f du RGPD.</li>
      </UL>
    ),
  },
  {
    id: "destinataires",
    title: "Destinataires et sous-traitants",
    icon: Users,
    body: (
      <>
        <P>Vos données ne sont ni vendues ni utilisées à des fins publicitaires. Elles sont traitées par :</P>
        <UL>
          <li><strong>Neon</strong> : base de données (comptes, sessions, profils, programmes), hébergée dans la région {DATA_REGION}. Les mots de passe y sont stockés hachés.</li>
          <li><strong>Google (Gemini API), Google Ireland Limited</strong> : reçoit votre profil sportif et, si vous y avez consenti, vos blessures, uniquement le temps de rédiger le programme. Votre e-mail et votre prénom ne lui sont jamais transmis.{" "}
            {AI_PAID_TIER
              ? "Le service utilise l'offre payante de l'API Gemini, dans laquelle Google s'engage à ne pas utiliser ces contenus pour améliorer ses produits."
              : "Le service utilise actuellement l'offre gratuite de l'API Gemini : selon les conditions de Google, ces contenus peuvent être utilisés pour améliorer ses produits et être relus par des personnes."}
          </li>
          <li><strong>Google (Gmail), Google Ireland Limited</strong> : envoi des e-mails d'inscription et de réinitialisation depuis l'adresse de contact du service (reçoit votre adresse e-mail et le contenu de ces e-mails).</li>
          <li><strong>Vercel</strong> : hébergement du site et de l'API, par lequel transitent vos requêtes.</li>
        </UL>
      </>
    ),
  },
  {
    id: "transferts",
    title: "Transferts hors de l'Union européenne",
    icon: Building2,
    body: (
      <P>
        Vercel et Neon sont des sociétés établies hors de l'Union européenne. Les
        transferts éventuels sont encadrés par les clauses contractuelles types de la Commission
        européenne et, le cas échéant, par le cadre de protection des données UE–États-Unis.
      </P>
    ),
  },
  {
    id: "conservation",
    title: "Durée de conservation",
    icon: Database,
    body: (
      <P>
        Vos données sont conservées tant que votre compte existe. Lorsque vous le supprimez, votre
        compte, votre profil, vos blessures et tous vos programmes sont effacés immédiatement ; les
        sauvegardes techniques de l'hébergeur sont écrasées dans leur cycle normal. Effacer le champ
        des blessures supprime ces données et votre consentement associé.
      </P>
    ),
  },
  {
    id: "droits",
    title: "Vos droits",
    icon: ShieldCheck,
    body: (
      <>
        <P>
          Vous disposez des droits d'accès, de rectification, d'effacement, de portabilité, de
          limitation et d'opposition, ainsi que du droit de retirer votre consentement. Depuis
          l'application, dans <em>Paramètres du compte → Données</em>, vous pouvez :
        </P>
        <UL>
          <li>télécharger toutes vos données dans un fichier JSON ;</li>
          <li>supprimer définitivement votre compte et vos données.</li>
        </UL>
        <P>
          Pour toute autre demande, écrivez à <EmailLink />. Une réponse vous sera apportée sous un mois.
          Vous pouvez aussi adresser une réclamation à la CNIL (
          <a href="https://www.cnil.fr" target="_blank" rel="noreferrer" className="text-[var(--color-accent-fg)] underline underline-offset-2">cnil.fr</a>).
        </P>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies et stockage local",
    icon: Cookie,
    body: (
      <P>
        GymAI n'utilise aucun cookie publicitaire ni outil de mesure d'audience. Le navigateur
        conserve seulement votre session de connexion et votre choix de thème (stockage local),
        indispensables au fonctionnement du site : aucun consentement n'est donc requis. Les polices
        sont servies par le site lui-même, sans appel à un service tiers.
      </P>
    ),
  },
  {
    id: "securite",
    title: "Sécurité",
    icon: Lock,
    body: (
      <P>
        Les échanges sont chiffrés (HTTPS), les mots de passe sont hachés, et chaque utilisateur ne
        peut accéder qu'à ses propres données, ce qui est garanti jusque dans la base de données.
      </P>
    ),
  },
  {
    id: "age",
    title: "Âge minimum",
    icon: UserCheck,
    body: <P>Le service est réservé aux personnes âgées de 15 ans ou plus.</P>,
  },
];

const TERMS: Section[] = [
  {
    id: "objet",
    title: "Objet",
    icon: FileText,
    body: (
      <P>
        Les présentes conditions encadrent l'utilisation de GymAI, service gratuit qui génère des
        programmes d'entraînement à partir des informations que vous fournissez. Créer un compte
        implique leur acceptation.
      </P>
    ),
  },
  {
    id: "acces",
    title: "Accès et compte",
    icon: UserCheck,
    body: (
      <UL>
        <li>Le service est réservé aux personnes de 15 ans ou plus.</li>
        <li>Vous vous engagez à fournir une adresse e-mail valide et à garder votre mot de passe confidentiel.</li>
        <li>Vous êtes responsable de l'exactitude des informations que vous indiquez, qui déterminent votre programme.</li>
      </UL>
    ),
  },
  {
    id: "sante",
    title: "Santé et limites du service",
    icon: HeartPulse,
    body: (
      <>
        <P>
          Les programmes sont rédigés automatiquement par une intelligence artificielle, qui peut
          se tromper. Ils ne remplacent pas l'avis d'un médecin, d'un kinésithérapeute ou d'un
          coach diplômé.
        </P>
        <UL>
          <li>Consultez un professionnel de santé avant de commencer, surtout en cas de blessure, de pathologie ou de grossesse.</li>
          <li>Adaptez les charges à vos sensations et arrêtez immédiatement en cas de douleur.</li>
          <li>Vous pratiquez sous votre propre responsabilité.</li>
        </UL>
      </>
    ),
  },
  {
    id: "usage",
    title: "Utilisation acceptable",
    icon: ShieldCheck,
    body: (
      <P>
        Il est interdit de perturber le service, de contourner ses limites d'utilisation, de
        l'automatiser à grande échelle ou d'accéder aux données d'autres utilisateurs. En cas
        d'abus, le compte concerné peut être suspendu.
      </P>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    icon: Scale,
    body: (
      <P>
        Le service est fourni gratuitement et en l'état, sans garantie de disponibilité continue.
        Dans les limites permises par la loi, l'éditeur ne saurait être tenu responsable des
        conséquences de l'exécution d'un programme, ni d'une interruption du service.
      </P>
    ),
  },
  {
    id: "fin",
    title: "Suppression du compte",
    icon: Database,
    body: (
      <P>
        Vous pouvez supprimer votre compte à tout moment depuis <em>Paramètres du compte → Données</em>.
        Toutes vos données sont alors effacées.
      </P>
    ),
  },
  {
    id: "modifications",
    title: "Modifications",
    icon: FileText,
    body: (
      <P>
        Ces conditions peuvent évoluer. En cas de changement important, vous en serez informé dans
        l'application.
      </P>
    ),
  },
  {
    id: "droit",
    title: "Droit applicable",
    icon: Gavel,
    body: (
      <P>
        Les présentes conditions sont soumises au droit français. En cas de litige, une solution
        amiable sera recherchée avant toute action ; à défaut, les tribunaux français sont
        compétents. Contact : <EmailLink />.
      </P>
    ),
  },
];

const legalFr: LegalBundle = {
  updatedLabel: "Dernière mise à jour",
  questionLabel: "Une question ?",
  tocLabel: "Sommaire",
  docs: {
  mentions: {
    title: "Mentions légales",
    intro: "Qui édite GymAI, et qui l'héberge.",
    sections: MENTIONS,
  },
  privacy: {
    title: "Politique de confidentialité",
    intro: "Quelles données GymAI collecte, pourquoi, avec qui elles sont partagées, et comment exercer vos droits.",
    sections: PRIVACY,
  },
  terms: {
    title: "Conditions d'utilisation",
    intro: "Les règles d'utilisation du service, et ses limites.",
    sections: TERMS,
  },
  },
};

export default legalFr;
