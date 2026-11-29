# Consignes pour Claude — ERP/CRM SDE Koncept (plateforme hôte)

- Langue : code métier, interface, commits et documentation en **français**.
- Architecture : lire `docs/ARCHITECTURE.md`. Ce dépôt = plateforme + noyau
  (`packages/noyau`) + socle. **Chaque module métier = une branche `module/<id>` du dépôt `kit-koncept/kit-koncept`** (Tiers : dépôt `sde-module-tiers`)
  monté en sous-module dans `modules/<id>`. Ne jamais coder un module métier dans `src/`.
- Méthode : un module à la fois. Ne jamais commencer un module tant que le
  précédent n'est pas marqué ✅ dans `SUIVI.md`.
- Travail sur un module : branche + PR **dans le dépôt du module** ; puis PR sur la
  plateforme pour épingler la nouvelle version (`npm run modules:sync` + migration).
- À chaque livraison : mettre à jour `SUIVI.md` (statut, contenu livré, vérifications,
  checklist de validation), `docs/modules/NN-nom.md` et le `CHANGELOG.md` du module.
- Montants en FCFA : entiers, `Decimal(14,0)` en base, `formatFCFA` à l'affichage.
  Aucun taux de taxe ni format de numéro en dur : `calculerTotaux` et
  `prochainNumeroDocument` (dans la transaction de création).
- Sécurité : chaque route de module déclare sa permission ; chaque action serveur
  commence par `exigerPermission(...)`. Toute écriture métier passe par `journaliser(...)`.
- Données : pas de relation Prisma entre modules (stocker l'identifiant), tables
  préfixées par l'id du module.
- Avant de livrer : `npm run modules:sync`, `npm test`, `npm run typecheck`,
  `npm run lint`, `npm run build`, `npm run verifier:ergonomie` (serveur lancé : aucune barre de défilement
  ni débordement sur ordinateur, portable et téléphone), puis un parcours réel dans le navigateur.
- Ergonomie : se mettre à la place de l'utilisateur. Un seul endroit par niveau de navigation ; pas d'action
  dans les onglets ; pas de champ ou de ligne vide imposés ; vocabulaire du métier, pas de jargon.
