/**
 * French: the source language. Every key here must exist in en.ts, which
 * TypeScript enforces through the `Dict` type.
 */
const fr = {
  meta: {
    title: "GymAI — Votre programme d'entraînement personnalisé",
    description:
      "GymAI génère un programme d'entraînement personnalisé à partir de vos objectifs, votre niveau, votre équipement et votre planning.",
  },

  common: {
    loading: "Chargement…",
    close: "Fermer",
    cancel: "Annuler",
    back: "Retour",
    continue: "Continuer",
    save: "Enregistrer",
    retry: "Réessayer",
    optional: "(facultatif)",
    edit: "Modifier",
  },

  nav: {
    mainAria: "Navigation principale",
    homeAria: "GymAI, accueil",
    home: "Accueil",
    howItWorks: "Fonctionnement",
    faq: "FAQ",
    about: "À propos",
    myProgram: "Mon programme",
    signIn: "Se connecter",
    start: "Commencer",
    createProgram: "Créer mon programme",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    accountMenu: "Menu du compte",
    accountSettings: "Paramètres du compte",
    signOut: "Se déconnecter",
    theme: "Thème de l'interface",
    themeLight: "Clair",
    themeDark: "Sombre",
    themeSystem: "Système",
    language: "Langue",
    switchLanguage: "Passer en {{lang}}",
  },

  footer: {
    disclaimer:
      "Les programmes sont générés automatiquement et ne remplacent pas l'avis d'un professionnel de santé. En cas de douleur, arrêtez l'exercice.",
    legalAria: "Informations légales",
    mentions: "Mentions légales",
    privacy: "Confidentialité",
    terms: "Conditions d'utilisation",
  },

  home: {
    badge: "Programme écrit en direct par l'IA",
    title: "Un programme écrit pour vous, pas pour tout le monde.",
    intro:
      "Indiquez votre objectif, votre niveau, votre matériel et le temps dont vous disposez. GymAI rédige un programme complet que vous pouvez suivre dès votre prochaine séance, et ajuster quand vos contraintes changent.",
    ctaCreate: "Créer mon programme",
    ctaSeePlan: "Voir mon programme",
    haveAccount: "J'ai déjà un compte",
    free: "Gratuit. Votre programme est prêt en moins d'une minute.",
    welcomeBack: "Bon retour, {{name}}.",
    welcomeBackNoName: "Bon retour.",
    badges: ["+2,5 kg cette semaine", "RPE 8", "Repos 2 min"],
    exercises: [
      "Squat barre",
      "Développé couché",
      "Tractions",
      "Soulevé de terre roumain",
      "Développé militaire",
      "Hip thrust",
      "Rowing barre",
      "Fentes bulgares",
      "Dips",
      "Curl incliné",
    ],
    inputsTitle: "Chaque réponse change le programme.",
    inputsIntro:
      "Pas de modèle générique rempli à la va-vite : ce que vous indiquez décide directement de ce que vous ferez à la salle.",
    inputs: [
      {
        input: "Votre objectif",
        effect: "Fixe les plages de répétitions, le volume hebdomadaire et le choix des exercices principaux.",
      },
      {
        input: "Votre niveau",
        effect: "Règle la complexité des mouvements, l'intensité de départ et le rythme de progression.",
      },
      {
        input: "Vos jours et votre temps",
        effect:
          "Déterminent la répartition de la semaine et le nombre d'exercices qui tiennent dans chaque séance.",
      },
      {
        input: "Votre matériel",
        effect: "Seuls les exercices réalisables avec ce que vous avez sont proposés.",
      },
      {
        input: "Vos blessures",
        effect: "Les mouvements à risque sont écartés, avec une alternative pour chacun.",
      },
    ],
    stepsTitle: "Trois étapes, puis vous vous entraînez.",
    steps: [
      { title: "Répondez à quelques questions", text: "Objectif, niveau, planning, matériel. Moins de deux minutes." },
      {
        title: "Recevez votre programme",
        text: "Séances, séries, répétitions, repos et RPE, écrits sous vos yeux.",
      },
      {
        title: "Ajustez quand votre vie change",
        text: "Nouveau planning, nouvelle salle, nouvel objectif : recalibrez en un clic.",
      },
    ],
    ctaTitle: "Prêt pour la prochaine séance ?",
    ctaText: "Créez votre programme maintenant et commencez dès aujourd'hui.",
  },

  preview: {
    aria: "Exemple de séance générée",
    profile: "Votre profil",
    chips: ["Prise de masse", "Intermédiaire", "4 jours", "60 min", "Salle complète"],
    ready: "Programme prêt",
    writing: "Rédaction en cours",
    session: "Mardi — Dos et biceps",
    duration: "~ 58 min",
    exercise: "Exercice",
    setsReps: "Séries × reps",
    rest: "Repos",
    rpe: "RPE",
    rows: [
      { name: "Tractions lestées", rest: "2 min 30" },
      { name: "Rowing barre buste penché", rest: "2 min" },
      { name: "Développé incliné haltères", rest: "1 min 30" },
      { name: "Tirage visage poulie", rest: "1 min" },
      { name: "Curl incliné", rest: "1 min" },
    ],
  },

  options: {
    goal: {
      bulk: { label: "Prise de masse", hint: "Gagner du muscle" },
      cut: { label: "Sèche", hint: "Perdre du gras, garder le muscle" },
      recomp: { label: "Recomposition", hint: "Les deux à la fois" },
      strength: { label: "Force maximale", hint: "Soulever plus lourd" },
      endurance: { label: "Endurance", hint: "Tenir plus longtemps" },
      maintain: { label: "Maintien", hint: "Garder le niveau acquis" },
    },
    experience: {
      beginner: { label: "Débutant", hint: "Moins d'un an" },
      intermediate: { label: "Intermédiaire", hint: "1 à 3 ans" },
      advanced: { label: "Avancé", hint: "Plus de 3 ans" },
    },
    equipment: {
      full_gym: { label: "Salle complète", hint: "Machines, barres, poulies" },
      home_gym: { label: "Home gym", hint: "Rack, barre, banc" },
      dumbbells: { label: "Haltères", hint: "Une paire ou plus" },
      bodyweight: { label: "Poids du corps", hint: "Aucun matériel" },
    },
    split: {
      custom: { label: "Au choix de l'IA", hint: "Selon vos réponses" },
      full_body: { label: "Full body", hint: "Tout le corps à chaque séance" },
      upper_lower: { label: "Haut / bas", hint: "Alternance haut et bas du corps" },
      push_pull_legs: { label: "Push / pull / jambes", hint: "Poussée, tirage, jambes" },
    },
    minutes: "{{count}} min",
  },

  onboarding: {
    steps: [
      { title: "Quel est votre objectif ?", sub: "Tout le programme est construit autour de cette réponse." },
      { title: "Votre niveau et votre planning", sub: "Pour régler l'intensité, la fréquence et la durée des séances." },
      { title: "Votre matériel", sub: "Seuls les exercices réalisables avec ce que vous avez seront proposés." },
      { title: "Dernière vérification", sub: "Signalez une blessure si besoin, puis vérifiez vos réponses." },
    ],
    stepOf: "Étape {{n}} sur {{total}}",
    progressAria: "Progression du questionnaire",
    goal: "Objectif principal",
    experience: "Depuis combien de temps vous entraînez-vous ?",
    days: "Séances par semaine",
    session: "Durée d'une séance",
    equipment: "Matériel disponible",
    split: "Organisation de la semaine",
    injuries: "Blessures ou limitations",
    injuriesPlaceholder: "Par exemple : douleur au genou droit, épaule gauche fragile",
    injuriesHint: "Visible uniquement par vous. Sert à écarter les exercices à risque.",
    answers: "Vos réponses",
    recap: {
      goal: "Objectif",
      level: "Niveau",
      frequency: "Fréquence",
      frequencyValue: "{{count}} jours par semaine",
      duration: "Durée",
      durationValue: "{{count}} min par séance",
      equipment: "Matériel",
      split: "Organisation",
    },
    editAria: "Modifier : {{label}}",
    create: "Créer mon programme",
    loadingProfile: "Chargement de votre profil…",
  },

  consent: {
    text: "J'accepte que ces informations de santé soient enregistrées et transmises à notre fournisseur d'IA (Google) dans le seul but d'adapter mon programme. Je peux retirer mon accord à tout moment en effaçant ce champ.",
    more: "En savoir plus",
    error: "Cochez la case pour enregistrer vos blessures, ou videz le champ.",
  },

  profile: {
    loading: "Chargement de votre programme…",
    version: "Version {{version}}, créée le {{date}}",
    demoBadge: "Programme de démonstration",
    demoTitle: "Créé sans clé d'IA, à partir d'un modèle d'exemple",
    title: "Votre programme",
    adjust: "Ajuster le programme",
    summary: {
      goal: "Objectif",
      frequency: "Fréquence",
      split: "Organisation",
      sessions: "Séances",
      sessionsValue: "{{count}} par semaine",
    },
    week: "Votre semaine",
    arrowsHint: "Utilisez les flèches ← → pour changer de séance",
    tabsAria: "Séances de la semaine",
    sessionN: "Séance {{n}}",
    exercises_one: "{{count}} exercice",
    exercises_other: "{{count}} exercices",
    approxSets: ", environ {{count}} séries",
    progression: "Progression",
    sets: "Séries",
    reps: "Reps",
    rest: "Repos",
    rpe: "RPE",
    alternatives: "Alternatives : {{list}}",
    dismiss: "Masquer le message",
  },

  drawer: {
    title: "Ajuster le programme",
    sub: "Modifiez vos réponses : un nouveau programme sera créé à partir de celles-ci.",
    level: "Niveau",
    injuriesPlaceholder: "Par exemple : douleur à l'épaule droite",
    createNew: "Créer le nouveau programme",
    recreate: "Recréer le programme",
  },

  live: {
    done: "Programme prêt. Ouverture…",
    analysing: "Analyse de votre profil…",
    retrying: "Nouvel essai avec un autre modèle…",
    writing: "Rédaction de la séance {{n}} sur {{total}}…",
    demo: "Mode démo",
    titleWriting: "Création de votre programme",
    titleDone: "Votre programme est prêt.",
    goalSplit: "{{goal}}, en {{split}}",
    errorTitle: "Le programme n'a pas pu être créé",
    errorText: "Vos réponses sont enregistrées. Vous pouvez relancer la création maintenant.",
  },

  errorBoundary: {
    title: "La page n'a pas pu s'afficher",
    text: "Une erreur inattendue a interrompu l'affichage. Vos données ne sont pas perdues : rechargez la page pour reprendre.",
    reload: "Recharger la page",
  },

  field: {
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
  },

  auth: {
    modes: {
      "sign-in": { title: "Content de vous revoir", sub: "Connectez-vous pour retrouver votre programme." },
      "sign-up": {
        title: "Créez votre compte",
        sub: "Votre programme sera enregistré et accessible sur tous vos appareils.",
      },
      "forgot-password": {
        title: "Mot de passe oublié",
        sub: "Indiquez votre e-mail : vous recevrez un lien pour en choisir un nouveau.",
      },
      "reset-password": { title: "Nouveau mot de passe", sub: "Choisissez le mot de passe que vous utiliserez désormais." },
    },
    submit: {
      "sign-in": "Se connecter",
      "sign-up": "Créer mon compte",
      "forgot-password": "Envoyer le lien",
      "reset-password": "Enregistrer le mot de passe",
    },
    firstName: "Prénom",
    firstNameHint: "Facultatif. Utilisé pour vous saluer.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    newPassword: "Nouveau mot de passe",
    passwordHint: "Au moins {{count}} caractères.",
    forgot: "Mot de passe oublié ?",
    noAccount: "Pas encore de compte ?",
    createAccount: "Créer un compte",
    alreadyRegistered: "Déjà inscrit ?",
    backToSignIn: "Retour à la connexion",
    termsPrefix: "J'ai 15 ans ou plus et j'accepte les",
    termsLink: "conditions d'utilisation",
    termsAnd: "et la",
    privacyLink: "politique de confidentialité",
    errors: {
      emailRequired: "Indiquez votre adresse e-mail.",
      emailInvalid: "Cette adresse e-mail n'est pas valide.",
      passwordRequired: "Indiquez un mot de passe.",
      passwordShort: "Au moins {{count}} caractères.",
      termsRequired: "Acceptez les conditions pour créer votre compte.",
    },
    expired: "Votre session a expiré. Reconnectez-vous pour continuer.",
    expiredLink: "Ce lien n'est plus valide. Demandez-en un nouveau ci-dessous.",
    passwordReset: "Mot de passe modifié. Connectez-vous avec le nouveau.",
    sent: {
      title: "Vérifiez vos e-mails",
      confirmBefore: "Nous avons envoyé un lien de confirmation à ",
      confirmAfter: ". Ouvrez-le pour activer votre compte.",
      resetBefore: "Si un compte existe pour ",
      resetAfter: ", vous recevrez un lien pour choisir un nouveau mot de passe.",
      noMail: "Rien reçu après quelques minutes ? Regardez dans les indésirables.",
      newLinkPrefix: "Pour un nouveau lien, ",
      newLink: "réinscrivez-vous avec la même adresse",
      retryPrefix: "Sinon, ",
      retry: "refaites une demande",
    },
  },

  authErrors: {
    INVALID_EMAIL_OR_PASSWORD: "E-mail ou mot de passe incorrect.",
    EMAIL_NOT_VERIFIED: "Votre adresse e-mail n'est pas encore confirmée. Ouvrez le lien reçu par e-mail.",
    INVALID_PASSWORD: "Mot de passe actuel incorrect.",
    PASSWORD_TOO_SHORT: "Mot de passe trop faible : au moins 8 caractères.",
    PASSWORD_TOO_LONG: "Mot de passe trop long : 72 caractères maximum.",
    INVALID_TOKEN: "Ce lien n'est plus valide. Demandez-en un nouveau.",
    TOO_MANY_REQUESTS: "Trop de tentatives. Patientez une minute avant de réessayer.",
    network: "Service de connexion injoignable. Vérifiez votre connexion internet.",
    unexpected: "Une erreur inattendue est survenue. Réessayez.",
  },

  apiErrors: {
    NETWORK: "Serveur injoignable. Vérifiez votre connexion.",
    SERVER: "Le serveur ne répond pas correctement. Réessayez dans un instant.",
    UNAUTHENTICATED: "Session expirée, reconnectez-vous.",
    SESSION_EXPIRED: "Session expirée, reconnectez-vous.",
    PROFILE_REQUIRED: "Complétez votre profil avant de créer un programme.",
    INVALID_PROFILE: "Certaines réponses sont invalides. Vérifiez le questionnaire.",
    AI_UNAVAILABLE: "Impossible de générer un programme pour le moment. Réessayez dans quelques instants.",
    AI_TIMEOUT: "La génération a pris trop de temps. Réessayez dans un instant.",
    AI_CONFIG: "Le service d'IA est mal configuré. Réessayez plus tard.",
    RATE_LIMITED: "Trop de créations d'affilée. Réessayez un peu plus tard.",
    IP_EMAIL_LIMIT:
      "Vous avez atteint la limite d'e-mails pour aujourd'hui depuis cette connexion. Réessayez demain.",
    DAILY_EMAIL_LIMIT:
      "Le service a atteint sa limite d'e-mails pour aujourd'hui. Réessayez demain, le compteur repart à zéro à minuit.",
    EMAIL_FAILED: "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques minutes.",
    WEAK_PASSWORD: "Mot de passe trop faible.",
    INVALID_INPUT: "Certaines informations sont invalides.",
    STREAM_CLOSED: "La connexion a été interrompue pendant la création.",
    DELETION_UNAVAILABLE: "La suppression de compte n'est pas disponible pour le moment.",
    PLAN_CORRUPT: "Ce programme est illisible, créez-en un nouveau.",
    LOAD_FAILED: "Impossible de charger vos données.",
    SAVE_FAILED: "Vos réponses n'ont pas pu être enregistrées.",
    GENERATION_FAILED: "La création du programme a échoué.",
    DELETE_FAILED: "La suppression a échoué.",
    DOWNLOAD_FAILED: "Le téléchargement a échoué. Réessayez dans un instant.",
    ORIGIN_NOT_ALLOWED: "Cette adresse du site n'est pas autorisée à utiliser l'API. Ouvrez le site depuis son adresse principale.",
    INTERNAL: "Erreur interne du serveur. Réessayez.",
  },

  account: {
    back: "Retour au programme",
    title: "Paramètres du compte",
    navAria: "Sections du compte",
    tabs: { settings: "Profil", security: "Sécurité", data: "Données" },
    identityTitle: "Identité",
    identityDesc: "Comment l'application s'adresse à vous.",
    saved: "Profil enregistré.",
    emailTitle: "Adresse e-mail",
    emailDesc: "Utilisée pour vous connecter et récupérer votre compte.",
    passwordTitle: "Mot de passe",
    passwordDesc: "Choisissez-en un que vous n'utilisez nulle part ailleurs.",
    currentPassword: "Mot de passe actuel",
    newPassword: "Nouveau mot de passe",
    confirmPassword: "Confirmation",
    passwordMismatch: "Les deux mots de passe ne correspondent pas.",
    changePassword: "Modifier le mot de passe",
    passwordChanged: "Mot de passe modifié. Vos autres appareils ont été déconnectés.",
    exportTitle: "Télécharger mes données",
    exportDesc: "Un fichier JSON avec votre profil, vos blessures déclarées et toutes les versions de votre programme.",
    exportButton: "Télécharger mes données",
    exportPreparing: "Préparation…",
    exportDone: "Téléchargé",
    deleteTitle: "Supprimer le compte",
    deleteDesc:
      "Efface définitivement votre compte, votre profil, vos blessures déclarées et toutes les versions de votre programme.",
    deleteButton: "Supprimer mon compte",
    deleteWarningBefore: "Cette action est ",
    deleteWarningStrong: "irréversible",
    deleteWarningAfter: ". Pour confirmer, tapez ",
    confirmWord: "SUPPRIMER",
    confirmLabel: "Confirmation",
    deleting: "Suppression…",
    deleteForever: "Supprimer définitivement",
  },

  howItWorks: {
    title: "Comment GymAI construit votre programme",
    intro:
      "De vos réponses à la séance du jour : ce qui se passe entre le moment où vous cliquez et celui où votre semaine s'affiche.",
    steps: [
      {
        title: "Vous décrivez votre situation",
        text: "Objectif, niveau, jours disponibles, durée des séances, matériel et blessures éventuelles. Six questions, moins de deux minutes.",
      },
      {
        title: "L'IA rédige le programme",
        text: "Un modèle de langage reçoit votre profil avec des règles strictes : nombre exact de séances, exercices compatibles avec votre matériel, intensité adaptée à votre niveau.",
      },
      {
        title: "Vous le voyez s'écrire",
        text: "Chaque séance apparaît pendant qu'elle est rédigée. Rien n'est simulé : ce que vous voyez, c'est le programme en train d'être écrit.",
      },
      {
        title: "Le serveur vérifie tout",
        text: "Avant d'être enregistré, le programme est validé : structure, nombre de séances, séries, répétitions et RPE. Un résultat incomplet est rejeté et redemandé.",
      },
      {
        title: "Vous ajustez quand il le faut",
        text: "Nouveau planning, nouvelle salle, blessure : modifiez vos réponses et une nouvelle version est créée. Les précédentes restent dans votre historique.",
      },
    ],
    glossaryTitle: "Lire votre programme",
    glossary: [
      { term: "Séries × reps", text: "Le nombre de séries, et la fourchette de répétitions à viser dans chacune." },
      { term: "Repos", text: "Le temps de récupération entre deux séries du même exercice." },
      {
        term: "RPE",
        text: "L'effort perçu, sur 10. Un RPE de 8 signifie que vous pourriez encore faire environ deux répétitions.",
      },
      { term: "Alternatives", text: "Des exercices équivalents si une machine est prise ou si un mouvement vous gêne." },
    ],
    cta: "Créer mon programme",
  },

  faq: {
    title: "Questions fréquentes",
    intro: "Tout ce qu'on nous demande sur GymAI. Une autre question ? Écrivez-nous.",
    items: [
      {
        q: "GymAI est-il gratuit ?",
        a: "Oui. Créer un compte et générer des programmes est gratuit, dans la limite de quelques créations par jour pour garder le service disponible pour tous.",
      },
      {
        q: "Le programme remplace-t-il un coach ou un médecin ?",
        a: "Non. Il est rédigé automatiquement et peut contenir des erreurs. Consultez un professionnel de santé avant de commencer, surtout en cas de blessure, et arrêtez l'exercice en cas de douleur.",
      },
      {
        q: "Puis-je modifier mon programme ?",
        a: "Oui. Depuis votre programme, « Ajuster le programme » vous permet de changer vos réponses : une nouvelle version est créée en quelques secondes.",
      },
      {
        q: "Que se passe-t-il avec mes blessures déclarées ?",
        a: "Elles ne sont enregistrées qu'avec votre accord explicite, et servent uniquement à écarter les mouvements à risque. Effacez le champ pour les supprimer.",
      },
      {
        q: "Quel matériel faut-il ?",
        a: "Aucun en particulier : choisissez entre salle complète, home gym, haltères ou poids du corps, et seuls des exercices réalisables vous sont proposés.",
      },
      {
        q: "Je n'ai pas reçu l'e-mail de confirmation.",
        a: "Regardez dans les indésirables. Sinon, réinscrivez-vous avec la même adresse pour recevoir un nouveau lien.",
      },
      {
        q: "Comment supprimer mon compte ?",
        a: "Dans Paramètres du compte → Données. Votre compte et toutes vos données sont effacés immédiatement. Vous pouvez aussi les télécharger avant.",
      },
    ],
    contact: "Une autre question ?",
  },

  about: {
    title: "À propos de GymAI",
    intro:
      "GymAI est né d'un constat simple : les programmes trouvés en ligne sont écrits pour tout le monde, donc pour personne.",
    sections: [
      {
        title: "Pourquoi GymAI",
        text: "Un débutant qui s'entraîne trois fois par semaine avec des haltères n'a pas les mêmes besoins qu'un pratiquant avancé en salle complète. GymAI part de votre situation réelle pour écrire un programme que vous pouvez suivre dès votre prochaine séance.",
      },
      {
        title: "Ce qui compte pour nous",
        text: "La clarté d'abord : séries, répétitions, repos et intensité, sans jargon inutile. Votre vie privée ensuite : pas de publicité, pas de revente de données, et vous pouvez tout télécharger ou tout supprimer en un clic.",
      },
      {
        title: "Qui est derrière",
        text: "GymAI est un projet indépendant conçu et développé par {{name}}. Une idée, un bug, une suggestion ? Écrivez à {{email}}.",
      },
    ],
  },

  configError: {
    title: "Configuration manquante",
  },
};

export default fr;
export type Dict = typeof fr;
