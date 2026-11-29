# ERP/CRM SDE Koncept

Application de gestion de SDE Koncept (BTP) : CRM, ventes, stock, achats, frais,
trésorerie, marges, chantiers.

Ce dépôt est la **plateforme hôte**. Chaque module métier a son propre historique
(Tiers : dépôt `sde-module-tiers` ; modules 2 à 10 : dépôt `kit-koncept/kit-koncept`, une branche `module/<id>` chacun)
et se branche dans `modules/` comme sous-module Git.

👉 Avancement et validations : **[SUIVI.md](./SUIVI.md)** ·
Fonctionnement des modules : **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)**

## Technologies

- [Next.js 15](https://nextjs.org) (App Router, TypeScript, actions serveur)
- PostgreSQL + [Prisma](https://www.prisma.io) (schéma : `prisma/schema/`)
- Tailwind CSS 4
- Vitest (tests)

## Installer et lancer en local

Prérequis : Node.js 20 ou plus, PostgreSQL 14 ou plus.

```bash
git clone --recurse-submodules https://github.com/kit-koncept/sde-koncept-erp
cd sde-koncept-erp
npm install
cp .env.example .env          # puis renseigner DATABASE_URL et AUTH_SECRET
npm run db:migrate            # crée les tables
npm run db:seed               # société, taxes, numérotation, droits, 1er administrateur
npm run dev                   # http://localhost:3000
```

Première connexion : l'email et le mot de passe définis par `SEED_ADMIN_EMAIL` /
`SEED_ADMIN_PASSWORD` dans `.env`. Le mot de passe doit être changé immédiatement.

## Commandes utiles

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm test` | Tests automatiques |
| `npm run typecheck` | Vérification des types |
| `npm run lint` | Vérification du style |
| `npm run build` | Compilation de production |
| `npm run db:studio` | Explorer la base dans le navigateur |
| `npm run modules:sync` | Brancher les modules présents dans `modules/` |
| `npm run modules:droits` | Enregistrer les droits des modules en base |
| `npm run module:nouveau` | Créer un nouveau module à partir du modèle |

## Organisation du code

```
packages/noyau/           @sdek/noyau : base, sécurité, droits, taxes, numérotation, journal, UI
src/app/(app)/…           Pages du socle (paramètres, utilisateurs, droits, journal)
src/app/(app)/[module]/   Routeur : sert les pages des modules sous /<id>/…
src/modules/              Manifeste du socle, catalogue des modules, registre
modules/<id>/             Modules (sous-modules Git, un dépôt chacun)
modele-module/            Squelette d'un nouveau module
prisma/schema/            Schéma (socle + copies des modules) et migrations
scripts/                  Synchronisation des modules, droits, création de module
docs/                     Architecture et documentation de chaque module
```

## Ajouter un module

Voir le détail dans [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md). En résumé :

```bash
git submodule add -b module/<id> https://github.com/kit-koncept/kit-koncept modules/<id>
npm install && npm run modules:sync
npm run db:migrate -- --name module_<id>
npm run modules:droits
```

## Workflow Git

- `main` (plateforme et modules) ne contient que du travail **validé**.
- Un module se développe dans **son dépôt**, sur une branche, et se livre par Pull Request.
- Une fois validé, la plateforme épingle sa nouvelle version (PR sur la plateforme).
- Davy relit, teste avec la checklist de `SUIVI.md`, puis fusionne.
