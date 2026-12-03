# ⚡ GymAI — Forge Your Legacy

**GymAI** génère des programmes d'entraînement personnalisés à partir de votre objectif, votre
niveau, votre matériel et le temps dont vous disposez réellement. Un modèle d'IA rédige le
programme, le serveur le valide et le diffuse en direct : la semaine se construit à l'écran,
séance par séance, pendant qu'elle est écrite. En français et en anglais.

## 🏗️ Architecture

```
.
├── api/index.js            # Fonction Vercel : point d'entrée de l'API
├── src/                    # Site React (Vite)
│   ├── componentes/        # home/, layout/, plan/ (LiveBuild…), ui/
│   ├── context/            # session, données, génération
│   ├── i18n/               # fr.ts (référence) et en.ts
│   ├── lib/                # client API (streaming), client d'auth, motion, thème
│   └── pages/              # accueil, onboarding, programme, compte, légal, FAQ…
├── server/                 # API Express (fonction Vercel en production)
│   ├── migrations/         # schéma SQL, appliqué dans l'ordre
│   ├── src/
│   │   ├── ai/             # prompt, streaming, repli entre modèles, mode démo
│   │   ├── auth/           # Better Auth : comptes, sessions, e-mails
│   │   ├── db/             # requêtes Postgres, migrations
│   │   ├── http/           # routes, sessions, limites
│   │   ├── mail/           # Gmail (SMTP) / Mailpit, modèles d'e-mails FR et EN
│   │   ├── bootstrap.ts    # assemblage, partagé par le serveur local et Vercel
│   │   └── vercel.ts       # entrée de la fonction
│   └── test/               # Vitest
└── docker-compose.yml      # Postgres + Mailpit pour le développement
```

| Domaine       | Technologie                                                      |
| ------------- | ---------------------------------------------------------------- |
| Site          | React 19, Vite 8, React Router 7, Tailwind CSS 4, Framer Motion  |
| Langues       | i18next (français, anglais)                                      |
| API           | Express 5, TypeScript, fonction Vercel                           |
| Base          | PostgreSQL : **Neon** en production, Docker en local             |
| Comptes       | **Better Auth** dans l'API, sessions par cookie HTTP-only        |
| IA            | **Google Gemini** (point d'accès compatible OpenAI)              |
| E-mails       | **Gmail** (SMTP) en production, **Mailpit** en local             |
| Qualité       | Zod, Vitest, Supertest, ESLint                                   |

Un seul domaine, une seule base : le site, l'API et les comptes vivent sur Vercel et Neon.

## 📦 Installation locale

Prérequis : Node 20.11+ et Docker.

```bash
git clone https://github.com/RayaneAMB/gym-ai-app.git
cd gym-ai-app
npm run setup                     # dépendances du site et de l'API
cp server/.env.example server/.env
```

Dans `server/.env`, renseignez `BETTER_AUTH_SECRET` (32 caractères aléatoires, la commande est
indiquée dans le fichier). Le reste fonctionne tel quel en local.

```bash
npm run db:start    # Postgres + Mailpit dans Docker, puis migrations
npm run dev:all     # site sur http://localhost:5180, API sur http://localhost:3001
```

Les e-mails (confirmation, mot de passe oublié) arrivent dans **Mailpit** :
http://127.0.0.1:58025.

| Commande             | Effet                                                      |
| -------------------- | ---------------------------------------------------------- |
| `npm run db:start`   | Démarre Postgres et Mailpit, applique les migrations       |
| `npm run db:stop`    | Les arrête (les données sont conservées)                   |
| `npm run db:migrate` | Applique les nouvelles migrations                          |
| `npm run db:reset`   | Repart d'une base vide                                     |
| `npm run check`      | ESLint, TypeScript (site + API) et tests                   |

### Mode démo

Sans `AI_API_KEY`, l'API diffuse un programme d'exemple construit à partir du profil, avec le
même flux que l'IA réelle et dans la langue de l'utilisateur. Ces programmes portent la mention
« Programme de démonstration ».

## 🔐 Comptes et e-mails

- **Better Auth** gère les comptes, les mots de passe (hachés) et les sessions, stockés dans la
  même base Postgres que le reste. La session est un cookie HTTP-only : aucun jeton n'est lisible
  en JavaScript.
- **Inscription** : confirmation obligatoire par e-mail ; le lien connecte directement.
- **Mot de passe oublié** : lien valable une heure ; la réinitialisation déconnecte tous les
  appareils. Changer de mot de passe depuis le compte déconnecte les autres appareils.
- **Tous les e-mails passent par l'API** et ses limites : **300 par jour** pour tout le site
  (Gmail en autorise 500) et **8 demandes par adresse IP et par jour**, remise à zéro à minuit
  (heure de Paris). Les points d'accès de Better Auth qui enverraient des e-mails sont désactivés,
  pour qu'on ne puisse pas contourner ces limites.
- **Connexion** limitée à 10 tentatives par minute et par IP.
- Les adresses IP ne sont jamais stockées en clair (hachage avec clé).

## 🔑 Variables d'environnement (API)

| Variable                  | Rôle                                                               |
| ------------------------- | ------------------------------------------------------------------ |
| `DATABASE_URL`            | Postgres. Sur Neon : la chaîne **« Pooled »** (hôte en `-pooler`).  |
| `DATABASE_URL_UNPOOLED`   | Facultatif : connexion directe, utilisée pour les migrations.       |
| `BETTER_AUTH_SECRET`      | Signe les sessions (32 caractères minimum).                        |
| `APP_URL`                 | URL du site (liens des e-mails). Détectée automatiquement sur Vercel. |
| `SMTP_USER`, `SMTP_PASS`  | Compte Gmail et mot de passe d'application. Obligatoires en production (ou `BREVO_API_KEY`). |
| `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` | Expéditeur. Par défaut : l'adresse de `SMTP_USER`.     |
| `AI_API_KEY`              | Clé Gemini. Vide = mode démo. Obligatoire en production.           |
| `AI_BASE_URL`, `AI_MODELS`| Fournisseur compatible OpenAI et modèles essayés dans l'ordre.     |
| `EMAIL_DAILY_LIMIT`, `EMAIL_IP_DAILY_LIMIT` | 300 et 8 par défaut.                             |
| `ALLOWED_ORIGINS`         | Origines supplémentaires (domaine personnalisé).                   |

Le serveur refuse de démarrer si une variable obligatoire manque, en la nommant.

## 🌐 API

Les routes `/api/profile`, `/api/plan` et `/api/account` exigent une session (cookie).

| Méthode  | Route                    | Rôle                                                        |
| -------- | ------------------------ | ----------------------------------------------------------- |
| `GET`    | `/api/health`            | État du service, de la base et de l'IA (publique).          |
| `POST`   | `/api/auth/sign-up`      | Inscription + e-mail de confirmation (publique, limitée).   |
| `POST`   | `/api/auth/recover`      | E-mail de réinitialisation (publique, limitée).             |
| `*`      | `/api/auth/*`            | Better Auth : connexion, déconnexion, session, vérification… |
| `GET`    | `/api/profile`           | Le profil, ou `204` s'il n'existe pas.                      |
| `PUT`    | `/api/profile`           | Valide et enregistre le profil.                             |
| `POST`   | `/api/plan/generate`     | Flux NDJSON : `start`, `partial`, `reset`, `ping`, puis `done` ou `error`. 5/min et 30/jour. |
| `GET`    | `/api/plan/current`      | Dernière version du plan, ou `204`.                         |
| `GET`    | `/api/plan/history`      | Les 20 dernières versions.                                  |
| `GET`    | `/api/account/export`    | Toutes les données du compte, en JSON.                      |
| `DELETE` | `/api/account`           | Supprime le compte et, en cascade, toutes ses données.      |

## 🗄️ Base de données

Le schéma est dans `server/migrations`, appliqué dans l'ordre par `npm run db:migrate` (et à
chaque déploiement Vercel). Les profils et programmes référencent la table `user` avec
`on delete cascade` : supprimer un compte efface ses sessions, son profil, ses blessures et tous
ses programmes. Les blessures ne peuvent pas être enregistrées sans un consentement daté : la
base le refuse.

## 🚢 Déploiement (Vercel + Neon + Gmail)

1. **Neon** — dans le projet (région Europe recommandée), copiez la chaîne de connexion
   **« Pooled »**. Les migrations créent les tables au premier déploiement ; les anciennes tables
   éventuelles ne sont pas touchées.
2. **Gmail** — activez la validation en deux étapes du compte, puis créez un mot de passe
   d'application sur https://myaccount.google.com/apppasswords.
3. **Vercel** — importez le dépôt sans changer les réglages : `vercel.json` définit
   l'installation, le build, les migrations, la fonction `api/index.js` (150 s maximum, pour le
   streaming) et les redirections. Ajoutez les variables :
   `DATABASE_URL`, `BETTER_AUTH_SECRET`, `AI_API_KEY`, `SMTP_USER`, `SMTP_PASS`,
   `NODE_ENV=production` (et `DATABASE_URL_UNPOOLED` si vous ne passez pas par l'intégration Neon
   de Vercel, qui la fournit). Avec un domaine personnalisé, ajoutez aussi `APP_URL`.

Les limites (générations, e-mails, connexions) sont comptées dans Postgres, donc partagées entre
toutes les instances de la fonction. L'offre gratuite de Vercel (Hobby) est réservée aux projets
non commerciaux.

## 🌍 Langues

L'interface existe en français et en anglais (`src/i18n`). La langue est détectée depuis le
navigateur puis mémorisée ; le bouton de langue est dans la barre de navigation. Les programmes
générés et les e-mails suivent la langue de l'utilisateur. Pour ajouter un texte, ajoutez la clé
dans `src/i18n/fr.ts` : TypeScript exige alors sa traduction dans `en.ts`.

## ⚖️ Légal et RGPD

- Pages `/mentions-legales`, `/confidentialite`, `/cgu` (FR et EN), liées depuis le pied de page.
  Éditeur, hébergeurs et réglages qui changent le texte : `src/lib/legal.ts`.
- Acceptation des conditions obligatoire à l'inscription, enregistrée avec sa date et sa version.
- Consentement explicite et daté pour les blessures (données de santé).
- Export JSON et suppression du compte depuis *Paramètres du compte → Données*.
- Police servie par le site, aucun cookie publicitaire ni outil de mesure d'audience.

Avant la mise en production : activez la **facturation** sur le projet Google AI Studio (l'offre
gratuite de Gemini autorise Google à réutiliser les contenus) puis passez `AI_PAID_TIER` à `true`
dans `src/lib/legal.ts`, et faites relire les pages légales par un professionnel.
