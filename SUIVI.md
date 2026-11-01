# Suivi du projet — ERP/CRM SDE Koncept

Ce fichier trace **tout ce qui est fait, livré et validé**, module par module.
Règle : on ne commence un module que lorsque le précédent est **validé**.

Chaque module métier vit dans **son propre dépôt GitHub** (`sde-module-<id>`) et se
branche sur la plateforme quand il est validé (voir `docs/ARCHITECTURE.md`).

Légende des statuts :
- ⏳ À faire
- 🔨 En développement
- 👀 En revue (livré, en attente de validation de Davy / de la direction)
- ✅ Validé (fusionné dans `main`)

---

## Tableau de bord des modules

| # | Module | Dépôt | Statut | Version | PR | Livré le | Validé le | Validé par |
|---|--------|-------|--------|---------|----|----------|-----------|------------|
| 0 | Socle (plateforme hôte) | `sde-koncept-erp` | ✅ Validé (1.0) · 👀 1.1 en revue | 1.1.0 | [#1](https://github.com/kit-koncept/sde-koncept-erp/pull/1) · [#2](https://github.com/kit-koncept/sde-koncept-erp/pull/2) | 01/11/2026 | 01/11/2026 (1.0) | Direction |
| 1 | Tiers : prospects, clients, fournisseurs, contacts | [`sde-module-tiers`](https://github.com/kit-koncept/sde-module-tiers) | ⏳ À faire (dépôt créé, squelette 0.1.0) | 0.1.0 | | | | |
| 2 | Produits & tarifs (achat / vente, nomenclatures) | `sde-module-produits` | ⏳ À faire | | | | | |
| 3 | Stock (mouvements, valeur, rotation) | `sde-module-stock` | ⏳ À faire | | | | | |
| 4 | Ventes : devis → commande → acompte → BL → facture | `sde-module-ventes` | ⏳ À faire | | | | | |
| 5 | Achats fournisseurs | `sde-module-achats` | ⏳ À faire | | | | | |
| 6 | Frais & charges (structure, salaires, commissions, déplacements, communication, R&D, impôts) | `sde-module-frais` | ⏳ À faire | | | | | |
| 7 | Trésorerie | `sde-module-tresorerie` | ⏳ À faire | | | | | |
| 8 | Marges (brute, nette, résiduelle) & statistiques | `sde-module-marges` | ⏳ À faire | | | | | |
| 9 | Chantiers BTP (situations de travaux, réunions, photos, GED) | `sde-module-btp` | ⏳ À faire | | | | | |
| 10 | Agenda 360° & planning GANTT | `sde-module-agenda` | ⏳ À faire | | | | | |

---

## Décisions prises

| Date | Décision |
|------|----------|
| 01/11/2026 | Application développée de zéro, module par module, dans le dépôt `kit-koncept/sde-koncept-erp`. |
| 01/11/2026 | Technologie : Next.js 15 (TypeScript) + PostgreSQL + Prisma. Hébergement prévu : Supabase (base) + Vercel (application). |
| 01/11/2026 | Claude écrit le code ; Davy relit, teste et valide chaque module via une Pull Request GitHub. |
| 01/11/2026 | Montants en FCFA (XAF), entiers sans centimes. Taxes et numérotation entièrement paramétrables (rien en dur dans le code). |
| 01/11/2026 | Ordre : Socle → Tiers → Produits → Stock → Ventes → Achats → Frais → Trésorerie → Marges → BTP → Agenda/GANTT. |
| 01/11/2026 | Module 0 (socle) **validé** par la direction et fusionné dans `main`. |
| 01/11/2026 | **Chaque module = un dépôt GitHub séparé** (`kit-koncept/sde-module-<id>`), monté dans `modules/` de la plateforme comme sous-module Git. La plateforme épingle une version validée de chaque module. Code commun dans `@sdek/noyau`. |
| 01/11/2026 | Droits par rôle stockés en base : chaque module déclare ses permissions, l'administrateur les ajuste dans « Droits par rôle ». |

---

## Questions ouvertes (à trancher)

| # | Question | Pour qui | Réponse |
|---|----------|----------|---------|
| Q1 | La **TPS 9,5 %** est-elle **ajoutée** au total du client ou **retenue à la source** par le client ? (réglage « Sens » dans Paramètres → Taxes, mis sur « Ajoutée » par défaut) | Comptable | |
| Q2 | La **CSS 1 %** s'applique-t-elle uniquement aux fournitures, ou aussi aux prestations ? | Comptable | |
| Q3 | Formats de numérotation souhaités (ex. `DEV-2026-0001`) : à confirmer ou modifier dans Paramètres → Numérotation. | Direction | |
| Q5 | Créer un jeton GitHub en lecture seule et l'ajouter comme secret `MODULES_TOKEN` (plateforme) et `PLATEFORME_TOKEN` (modules) — nécessaire pour que les vérifications automatiques lisent les dépôts privés. | Direction | |
| Q4 | Envoyer le **logo**, le **modèle d'en-tête / pied de page** et le **devis exemple** (nécessaires pour le modèle PDF et le module Ventes). | Direction | |

---

## Journal des livraisons

### Module 0 — Socle v1.1 : architecture modulaire · livré le 01/11/2026 · 👀 en revue

**Contenu livré**
- Code commun extrait dans le paquet `@sdek/noyau` (`packages/noyau`) : base, sécurité, droits, taxes, numérotation, journal, composants d'interface.
- Dossier `modules/` : chaque module est un **sous-module Git** pointant vers son propre dépôt.
- Contrat d'un module : `manifeste.ts` (identité, version, permissions, menu, dépendances) + `index.ts` (routes).
- Routeur : toute adresse `/<module>/…` est servie automatiquement avec contrôle du droit.
- `npm run modules:sync` : vérifie les modules, copie leurs schémas Prisma, les branche sur la plateforme.
- `npm run modules:droits` : enregistre les droits des modules en base.
- Nouvelle page **Administration → Droits par rôle** : l'administrateur coche ce que chaque rôle peut faire.
- `modele-module/` + `npm run module:nouveau` : création d'un nouveau module en une commande.
- Documentation : `docs/ARCHITECTURE.md`.

**Vérifications effectuées avant livraison**
- 24 tests automatiques (dont routeur et contrôle des manifestes) : ✅
- Typecheck, lint, compilation de production : ✅
- Essai complet avec un module de test monté dans `modules/` (puis retiré) : menu automatique, page du module, action serveur du module qui écrit en base, page de détail `/essai/notes/1`, route inconnue → 404, module non installé → 404 : ✅
- Droits : un commercial sans droit est refusé ; après attribution dans « Droits par rôle », il accède à la page mais l'action de modification reste refusée sans le droit « gérer » : ✅
- Modification des droits tracée dans le journal : ✅

**Checklist de validation (à cocher par Davy)**
- [ ] J'ai lu `docs/ARCHITECTURE.md`.
- [ ] La plateforme fonctionne comme avant (connexion, paramètres, utilisateurs).
- [ ] J'ai ouvert « Droits par rôle » et modifié un droit.
- [ ] J'ai relu le code de la Pull Request.
- [ ] **Validé** → fusion dans `main`, puis démarrage du module 1 dans `sde-module-tiers`.

### Module 0 — Socle (plateforme hôte) v1.0 · livré le 01/11/2026 · ✅ validé le 01/11/2026

**Contenu livré**
- Connexion sécurisée (mot de passe chiffré, session de 10 h), déconnexion.
- Mot de passe provisoire obligatoirement changé à la première connexion.
- 6 rôles : Administrateur, Direction, Commercial, Comptabilité, Technique, Consultation. Droits vérifiés côté serveur sur chaque page et chaque action.
- Gestion des utilisateurs : création, changement de rôle, désactivation / réactivation, réinitialisation du mot de passe. Impossible de supprimer le dernier administrateur.
- Un compte désactivé est déconnecté immédiatement.
- Paramètres de la société (raison sociale, NIF, RCCM, adresse, BP, banque, associés, mentions de pied de page) — base de l'en-tête des futurs documents.
- Taxes paramétrables : TVA 18 %, CSS 1 % (fournitures), TPS 9,5 % (prestations), avec assiette, sens (ajoutée / retenue), ordre, activation. Simulation de calcul affichée.
- Numérotation des documents (prospects, clients, fournisseurs, devis, commandes, acomptes, BL, factures, avoirs, commandes fournisseurs) : sans trou ni doublon, remise à 1 chaque année au choix.
- Journal d'activité : connexions, échecs de connexion, toutes les modifications.
- Registre des modules : le menu et le tableau de bord se construisent automatiquement ; les futurs modules s'y branchent.
- Interface utilisable sur ordinateur et téléphone.

**Vérifications effectuées avant livraison**
- 14 tests automatiques (calculs FCFA, taxes, numérotation, droits, mots de passe) : ✅
- Contrôle des types TypeScript et du style (ESLint) : ✅
- Compilation de production : ✅
- Test de la numérotation : 30 demandes simultanées → 30 numéros uniques ; passage à l'année suivante → retour à 0001 : ✅
- Parcours testé dans un navigateur : connexion, mauvais mot de passe, changement obligatoire du mot de passe, paramètres société, taxes, création d'un commercial, droits restreints du commercial, blocage du dernier administrateur, déconnexion d'un compte désactivé : ✅

**Reporté à plus tard (volontairement)**
- Modèle PDF commun (en-tête / pied de page) et téléversement du logo → avec le module 4 Ventes, une fois le modèle reçu.
- Limitation du nombre de tentatives de connexion → avant la mise en ligne publique.

**Checklist de validation (à cocher par Davy)**
- [ ] Je me suis connecté avec le compte administrateur et j'ai changé le mot de passe provisoire.
- [ ] J'ai rempli les paramètres de la société.
- [ ] J'ai vérifié les taxes et la simulation de calcul.
- [ ] J'ai vérifié les formats de numérotation.
- [ ] J'ai créé un utilisateur d'un autre rôle et vérifié qu'il ne voit que ce qu'il doit voir.
- [ ] J'ai consulté le journal d'activité.
- [ ] J'ai relu le code de la Pull Request.
- [ ] **Module validé** → fusion dans `main` et passage au module 1.
