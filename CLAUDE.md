# Consignes pour Claude — ERP/CRM SDE Koncept

- Langue : code métier, interface, commits et documentation en **français**.
- Méthode : un module à la fois, sur une branche `module/NN-nom`, livré par Pull Request.
  Ne jamais commencer un module tant que le précédent n'est pas marqué ✅ dans `SUIVI.md`.
- À chaque livraison : mettre à jour `SUIVI.md` (statut, contenu livré, vérifications,
  checklist de validation) et créer `docs/modules/NN-nom.md`.
- Montants en FCFA : entiers, `Decimal(14,0)` en base, `formatFCFA` à l'affichage.
  Aucun taux de taxe ni format de numéro en dur : utiliser `calculerTotaux` et
  `prochainNumeroDocument` (dans la transaction de création).
- Sécurité : chaque page ET chaque action serveur commence par `exigerPermission(...)`.
  Toute écriture métier est tracée avec `journaliser(...)`.
- Nouveau module : suivre « Ajouter un module » dans `README.md` et l'enregistrer
  dans `src/modules/registry.ts`.
- Avant de livrer : `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`,
  puis un parcours réel dans le navigateur.
