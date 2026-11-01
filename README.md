# ERP/CRM SDE Koncept

Application de gestion de SDE Koncept (BTP) : CRM, ventes, stock, achats, frais,
trésorerie, marges, chantiers. Construite **module par module** sur une plateforme hôte.

👉 L'avancement et les validations sont suivis dans **[SUIVI.md](./SUIVI.md)**.

## Technologies

- [Next.js 15](https://nextjs.org) (App Router, TypeScript, actions serveur)
- PostgreSQL + [Prisma](https://www.prisma.io) (schéma : `prisma/schema.prisma`)
- Tailwind CSS 4
- Vitest (tests)

## Installer et lancer en local

Prérequis : Node.js 20 ou plus, PostgreSQL 14 ou plus.

```bash
npm install
cp .env.example .env          # puis renseigner DATABASE_URL et AUTH_SECRET
npm run db:migrate            # crée les tables
npm run db:seed               # société, taxes, numérotation, 1er administrateur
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

## Organisation du code

```
prisma/schema.prisma      Modèle de données (une section par module)
prisma/seed.ts            Données initiales
src/modules/registry.ts   Registre des modules (menu, statut actif / à venir)
src/lib/auth/             Session, mots de passe, rôles et permissions
src/lib/taxes.ts          Moteur de calcul des taxes (paramétrable)
src/lib/numerotation.ts   Numéros de documents sans trou ni doublon
src/lib/audit.ts          Journal d'activité
src/components/ui/        Composants d'interface communs
src/app/(app)/…           Pages de l'application (protégées)
docs/modules/             Documentation de chaque module
```

## Ajouter un module

1. Modèles Prisma dans une section dédiée de `prisma/schema.prisma`, puis `npm run db:migrate`.
2. Permissions dans `src/lib/auth/permissions.ts` (et leur attribution par rôle).
3. Pages sous `src/app/(app)/<module>/` ; chaque page et action appelle `exigerPermission(...)`.
4. Entrées de menu et statut `"actif"` dans `src/modules/registry.ts`.
5. Tests, doc dans `docs/modules/`, mise à jour de `SUIVI.md`, Pull Request pour revue.

## Workflow Git

- `main` ne contient que des modules **validés**.
- Chaque module est développé sur une branche `module/NN-nom` et livré par Pull Request.
- Davy relit, teste avec la checklist de `SUIVI.md`, puis fusionne.
