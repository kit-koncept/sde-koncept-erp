# Consignes pour Claude — Module __NUMERO__ : __NOM__

Ce dépôt est un **module** de la plateforme `kit-koncept/sde-koncept-erp`.
Il ne fonctionne pas seul : il est monté dans `modules/__ID__/` de la plateforme
(sous-module Git). Lire le `README.md` et le `docs/ARCHITECTURE.md` de la plateforme.

- Français partout (code métier, interface, commits, docs).
- Importer uniquement depuis `@sdek/noyau/*` et, pour les modules déclarés dans `dependances`,
  depuis leurs `services` (`@sdek/module-<id>/services`) — jamais depuis `src/` de la plateforme.
- Chaque page déclare sa permission dans `index.ts` ; chaque action serveur commence
  par `exigerPermission("__PERM__.…")` et trace ses écritures avec `journaliser(...)`.
- Montants FCFA entiers (`Decimal(14,0)`), taxes via `calculerTotaux`, numéros via
  `prochainNumeroDocument` dans la transaction de création.
- Tables préfixées `__PERM___`, pas de relation Prisma vers un autre module.
- Incrémenter `version` dans `manifeste.ts` ET `package.json` à chaque livraison,
  et tenir `CHANGELOG.md` à jour.
- Avant de livrer, depuis la plateforme : `npm run modules:sync`, `npm test`,
  `npm run typecheck`, `npm run lint`, `npm run build`, puis parcours navigateur.
