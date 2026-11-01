# Suivi du projet — ERP/CRM SDE Koncept

Ce fichier trace **tout ce qui est fait, livré et validé**, module par module.
Règle : on ne commence un module que lorsque le précédent est **validé**.

Légende des statuts :
- ⏳ À faire
- 🔨 En développement
- 👀 En revue (livré, en attente de validation de Davy / de la direction)
- ✅ Validé (fusionné dans `main`)

---

## Tableau de bord des modules

| # | Module | Statut | Branche / PR | Livré le | Validé le | Validé par |
|---|--------|--------|--------------|----------|-----------|------------|
| 0 | Socle (plateforme hôte) | 👀 En revue | `module/00-socle` · [PR #1](https://github.com/kit-koncept/sde-koncept-erp/pull/1) | 01/11/2026 | | |
| 1 | Tiers : prospects, clients, fournisseurs, contacts | ⏳ À faire | | | | |
| 2 | Produits & tarifs (achat / vente, nomenclatures) | ⏳ À faire | | | | |
| 3 | Stock (mouvements, valeur, rotation) | ⏳ À faire | | | | |
| 4 | Ventes : devis → commande → acompte → BL → facture | ⏳ À faire | | | | |
| 5 | Achats fournisseurs | ⏳ À faire | | | | |
| 6 | Frais & charges (structure, salaires, commissions, déplacements, communication, R&D, impôts) | ⏳ À faire | | | | |
| 7 | Trésorerie | ⏳ À faire | | | | |
| 8 | Marges (brute, nette, résiduelle) & statistiques | ⏳ À faire | | | | |
| 9 | Chantiers BTP (situations de travaux, réunions, photos, GED) | ⏳ À faire | | | | |
| 10 | Agenda 360° & planning GANTT | ⏳ À faire | | | | |

---

## Décisions prises

| Date | Décision |
|------|----------|
| 01/11/2026 | Application développée de zéro, module par module, dans le dépôt `kit-koncept/sde-koncept-erp`. |
| 01/11/2026 | Technologie : Next.js 15 (TypeScript) + PostgreSQL + Prisma. Hébergement prévu : Supabase (base) + Vercel (application). |
| 01/11/2026 | Claude écrit le code ; Davy relit, teste et valide chaque module via une Pull Request GitHub. |
| 01/11/2026 | Montants en FCFA (XAF), entiers sans centimes. Taxes et numérotation entièrement paramétrables (rien en dur dans le code). |
| 01/11/2026 | Ordre : Socle → Tiers → Produits → Stock → Ventes → Achats → Frais → Trésorerie → Marges → BTP → Agenda/GANTT. |

---

## Questions ouvertes (à trancher)

| # | Question | Pour qui | Réponse |
|---|----------|----------|---------|
| Q1 | La **TPS 9,5 %** est-elle **ajoutée** au total du client ou **retenue à la source** par le client ? (réglage « Sens » dans Paramètres → Taxes, mis sur « Ajoutée » par défaut) | Comptable | |
| Q2 | La **CSS 1 %** s'applique-t-elle uniquement aux fournitures, ou aussi aux prestations ? | Comptable | |
| Q3 | Formats de numérotation souhaités (ex. `DEV-2026-0001`) : à confirmer ou modifier dans Paramètres → Numérotation. | Direction | |
| Q4 | Envoyer le **logo**, le **modèle d'en-tête / pied de page** et le **devis exemple** (nécessaires pour le modèle PDF et le module Ventes). | Direction | |

---

## Journal des livraisons

### Module 0 — Socle (plateforme hôte) · livré le 01/11/2026 · 👀 en revue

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
