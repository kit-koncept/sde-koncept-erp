# Suivi du projet — ERP/CRM SDE Koncept

Ce fichier trace **tout ce qui est fait, livré et validé**, module par module.
Règle : on ne commence un module que lorsque le précédent est **validé**.

Chaque module métier est monté dans `modules/<id>` comme sous-module Git : Tiers dans son dépôt
`sde-module-tiers`, les modules 2 à 10 dans le dépôt `kit-koncept/kit-koncept`, **une branche `module/<id>` par module**
(voir `docs/ARCHITECTURE.md`).

Légende des statuts :
- ⏳ À faire
- 🔨 En développement
- 👀 En revue (livré, en attente de validation de Davy / de la direction)
- ✅ Validé (fusionné dans `main`)

---

## Tableau de bord des modules

| # | Module | Dépôt | Statut | Version | PR | Livré le | Validé le | Validé par |
|---|--------|-------|--------|---------|----|----------|-----------|------------|
| 0 | Socle (plateforme hôte) | `sde-koncept-erp` | ✅ 1.8.0 fusionné (mise en ligne en cours) | 1.8.0 | [#1](https://github.com/kit-koncept/sde-koncept-erp/pull/1) · [#2](https://github.com/kit-koncept/sde-koncept-erp/pull/2) · [#4](https://github.com/kit-koncept/sde-koncept-erp/pull/4) · [#5](https://github.com/kit-koncept/sde-koncept-erp/pull/5) · [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) · [#13](https://github.com/kit-koncept/sde-koncept-erp/pull/13) | 23/11/2026 | 29/11/2026 (1.4) | Davy |
| 1 | Tiers : prospects, clients, fournisseurs, prestataires, contacts | [`sde-module-tiers`](https://github.com/kit-koncept/sde-module-tiers) | ✅ 1.4 fusionné (à valider à l'usage) | 1.4.0 | module [#1](https://github.com/kit-koncept/sde-module-tiers/pull/1) · [#2](https://github.com/kit-koncept/sde-module-tiers/pull/2) · [#3](https://github.com/kit-koncept/sde-module-tiers/pull/3) · [#4](https://github.com/kit-koncept/sde-module-tiers/pull/4) · [#5](https://github.com/kit-koncept/sde-module-tiers/pull/5) · plateforme [#3](https://github.com/kit-koncept/sde-koncept-erp/pull/3) · [#4](https://github.com/kit-koncept/sde-koncept-erp/pull/4) · [#5](https://github.com/kit-koncept/sde-koncept-erp/pull/5) | 23/11/2026 | 29/11/2026 (1.3) | Davy |
| 2 | Produits & tarifs (achat / vente, nomenclatures) | [`module/produits`](https://github.com/kit-koncept/kit-koncept/tree/module/produits) | ✅ 1.2 fusionné (à valider à l'usage) | 1.2.0 | module [#22](https://github.com/kit-koncept/kit-koncept/pull/22) · plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) · [#13](https://github.com/kit-koncept/sde-koncept-erp/pull/13) | 23/11/2026 | 29/11/2026 (1.0) | Davy |
| 3 | Stock (mouvements, valeur, rotation) | [`module/stock`](https://github.com/kit-koncept/kit-koncept/tree/module/stock) | ✅ 1.0 validé | 1.0.0 | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 4 | Ventes : devis → commande → acompte → BL → facture | [`module/ventes`](https://github.com/kit-koncept/kit-koncept/tree/module/ventes) | ✅ 1.1 fusionné | 1.1.x | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 5 | Achats fournisseurs | [`module/achats`](https://github.com/kit-koncept/kit-koncept/tree/module/achats) | ✅ 1.0 validé | 1.0.0 | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 6 | Frais & charges (structure, salaires, commissions, déplacements, communication, R&D, impôts) | [`module/frais`](https://github.com/kit-koncept/kit-koncept/tree/module/frais) | ✅ 1.1 fusionné | 1.1.x | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 7 | Trésorerie | [`module/tresorerie`](https://github.com/kit-koncept/kit-koncept/tree/module/tresorerie) | ✅ 1.1 fusionné | 1.1.x | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 8 | Marges (brute, nette, résiduelle) & statistiques | [`module/marges`](https://github.com/kit-koncept/kit-koncept/tree/module/marges) | ✅ 1.1 fusionné | 1.1.x | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 9 | Chantiers BTP (situations de travaux, réunions, photos, GED) | [`module/btp`](https://github.com/kit-koncept/kit-koncept/tree/module/btp) | ✅ 1.1 fusionné | 1.1.x | plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) | 23/11/2026 | 29/11/2026 | Davy |
| 10 | Agenda 360° & planning GANTT | [`module/agenda`](https://github.com/kit-koncept/kit-koncept/tree/module/agenda) | ✅ 1.2 fusionné (à valider à l'usage) | 1.2.0 | module [#21](https://github.com/kit-koncept/kit-koncept/pull/21) · plateforme [#6](https://github.com/kit-koncept/sde-koncept-erp/pull/6) · [#13](https://github.com/kit-koncept/sde-koncept-erp/pull/13) | 23/11/2026 | 29/11/2026 | Davy |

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
| 01/11/2026 | Plateforme 1.1 (architecture modulaire) **validée** et fusionnée (PR #2). |
| 01/11/2026 | Droits par rôle stockés en base : chaque module déclare ses permissions, l'administrateur les ajuste dans « Droits par rôle ». |

| 12/11/2026 | Tiers 1.0 **validé** et fusionné (PR plateforme #3, PR module #1). |
| 12/11/2026 | Rôle **Direction générale (DG)** créé (Bruno Ortiz) : tous les droits. La gestion des utilisateurs et des droits est **réservée à l'administrateur et à la DG**, elle ne peut être donnée à aucun autre rôle. |
| 12/11/2026 | **6 tableaux de bord** : Global, Commercial, Financier, Administratif, Technique, Délais de réalisation ; un droit d'accès par tableau ; chaque module y ajoute ses indicateurs. |
| 12/11/2026 | **Analyse par période** commune à toute la plateforme : jour, semaine, mois, trimestre, semestre, année, dates libres ; comparaison avec la période précédente. |
| 21/11/2026 | Socle 1.2 et Tiers 1.1 **validés** et fusionnés (PR plateforme #4, PR module #2). |
| 21/11/2026 | **Rôles personnalisables** : les rôles sont en base ; rôles de base ajoutés **Secrétariat** et **Chef de chantier** ; création de rôles depuis l'application ; **droits individuels** (accorder / retirer un droit à une personne précise). |
| 21/11/2026 | Fiche **Prestataire** (numéro `PRE-`), avec type de structure (entreprise individuelle, sous-traitant indépendant, TPE, PME, grande entreprise) et effectif ; **métiers** modifiables pour fournisseurs et prestataires. |
| 21/11/2026 | Toutes les listes : **10 lignes par page** avec Précédent / Suivant. |
| 21/11/2026 | À la demande de Davy, **les modules 2 à 10 sont développés à la suite** sans attendre la validation de chacun ; ils sont livrés ensemble en revue (exception à la règle « un module à la fois »). |
| 23/11/2026 | Modules 2 à 10 hébergés dans le dépôt **`kit-koncept/kit-koncept`, une branche `module/<id>` par module** (la création de nouveaux dépôts n'étant pas possible depuis la session de Claude). Tiers reste dans `sde-module-tiers`. |
| 23/11/2026 | **Échanges entre modules** : un module ne lit que les tables des modules dont il dépend, et n'écrit chez eux qu'au travers de leurs **services** (`@sdek/module-<id>/services`). |
| 23/11/2026 | **Sections de fiche** : un module peut ajouter un bloc à la fiche d'un autre (ex. documents de vente, chantiers sur la fiche client). |
| 29/11/2026 | Davy demande que **Claude fasse lui-même les fusions et toutes les opérations Git possibles** ; seules les actions qui exigent une personne (réglages GitHub, secrets, tests sur le PC) lui sont laissées, toujours avec les liens directs. PR plateforme #5, #6 et Tiers #3, #4 fusionnées ; vérifications automatiques des 10 modules au vert. |
| 23/11/2026 | **Comptes de trésorerie** (banques, caisses, mobile money) gérés dans le socle (Administration), utilisés par Ventes, Achats, Frais et Trésorerie. |

---

## Exigences enregistrées pour les modules à venir

Remarques de la direction (12/11/2026), à respecter dans les modules concernés :

| # | Exigence | Modules |
|---|----------|---------|
| E1 | Devis, bons de commande, factures d'acompte, bons de livraison, factures et avoirs sont **rattachés au client** et visibles dans son **compte client**, classés par date avec leur historique (création, envoi, modification, paiement…). | 4 Ventes · 1 Tiers (fiche client, section « Documents ») |
| E2 | Chaque type de document est **retrouvable à tout moment** : liste par jour, semaine, mois, trimestre, semestre, année ou dates libres (« à un jour J, tous les devis… »), classée dans l'ordre chronologique. | 4 Ventes · 5 Achats |
| E3 | **Statistiques par période** (mêmes périodes) pour connaître l'activité à un instant T : nombre et montant de devis, commandes, factures, avoirs, encaissements ; par client, par produit, par commercial ; comparaison avec la période précédente. | 4 Ventes · 8 Marges & statistiques · tableaux de bord |
| E5 | Les fournisseurs et prestataires sont classés par **métiers** (liste modifiable) ; les futurs modules Achats et Chantiers BTP s'en serviront pour choisir un sous-traitant. | 5 Achats · 9 BTP (Tiers 1.2 : en place) |
| E4 | Tableaux de bord **Global, Financier, Administratif, Commercial, Technique, Délais de réalisation**, chacun réservé aux rôles autorisés. | Tous (socle 1.2 : en place) |

---

## Questions ouvertes (à trancher)

| # | Question | Pour qui | Réponse |
|---|----------|----------|---------|
| Q1 | La **TPS 9,5 %** est-elle **ajoutée** au total du client ou **retenue à la source** par le client ? (réglage « Sens » dans Paramètres → Taxes, mis sur « Ajoutée » par défaut) | Comptable | |
| Q2 | La **CSS 1 %** s'applique-t-elle uniquement aux fournitures, ou aussi aux prestations ? | Comptable | |
| Q3 | Formats de numérotation souhaités (ex. `DEV-2026-0001`) : à confirmer ou modifier dans Paramètres → Numérotation. | Direction | |
| Q5 | Créer un jeton GitHub en lecture seule et l'ajouter comme secret `MODULES_TOKEN` (plateforme) et `PLATEFORME_TOKEN` (modules). | Direction | ✅ Fait le 01/11/2026 |
| Q7 | Valider la liste des **types de structure** des prestataires (entreprise individuelle, sous-traitant indépendant, TPE, PME, grande entreprise) — « définition à améliorer ». | Direction | |
| Q6 | Valider le contenu de chaque tableau de bord (proposition dans `docs/modules/00-socle.md`, section « Tableaux de bord »). | Direction | |
| Q8 | Valider les **taux de cotisations sociales** saisis par défaut (CNSS 2,5 % salarié / 16 % employeur, plafond 1 500 000 ; CNAMGS 2 % / 4,1 %) — indicatifs, modifiables dans Frais → Paie. | Comptable | |
| Q9 | Le réglage actuel des taxes en base est TPS « ajoutée » et CSS sur fournitures seulement : à confirmer avec Q1 et Q2 avant d'émettre de vraies factures. | Comptable | |
| Q10 | Branche par défaut du dépôt `kit-koncept/kit-koncept` à mettre sur `main`, et supprimer la branche `module/agenda` créée par erreur dans `sde-koncept-erp`. | Davy | Branche par défaut : ✅ fait le 23/11/2026 · suppression de la branche : à faire |
| Q4 | Envoyer le **logo**, le **modèle d'en-tête / pied de page** et le **devis exemple** (nécessaires pour le modèle PDF et le module Ventes). | Direction | |

---

## Journal des livraisons

### Socle 1.8 — préparation de la mise en ligne (Supabase, Vercel, organisation GitHub) · 19/12/2026 · en cours
Demande de Davy : passer à l'étape de collaboration — configuration de Supabase, organisation GitHub pour les intervenants.
Choix de Davy : dépôts déplacés dans l'organisation `prod-kitkoncept` et rendus privés ; données du PC copiées vers Supabase ;
application en ligne sur Vercel ; `dav-lbv` invité avec tous les droits.

Livré dans le code :
- Base : `directUrl` (migrations via le « Session pooler » Supabase) ; `scripts/securiser-supabase.sql` (aucun droit pour les
  rôles publics de Supabase, RLS sur toutes les tables, rejoué à chaque mise en ligne) — testé sur une base imitant Supabase : 64/64 tables protégées, 0 droit public.
- Mise en ligne : `.github/workflows/mise-en-ligne.yml` (après la vérification de `main`) → `scripts/deployer-base.cjs`
  (migrations, données de départ, droits, sécurisation) → construction → Vercel (`cdg1`, Paris). Projet Vercel `sde-koncept-erp` créé
  (Node 22 ; protection Vercel limitée aux versions de test, l'application garde sa propre connexion).
- `windows/copier-vers-supabase.bat` : copie tout ou rien de la base du PC vers Supabase (vérifie base du PC à jour et Supabase vide, contrôle les nombres) — cycle testé ici.
- Photos réduites automatiquement dans le navigateur (photo de 14 Mo → 1,3 Mo dans le pire des cas) ; envoi > 4 Mo bloqué avec un message clair (limite de Vercel).
- Messagerie : message clair si le mot de passe doit être ressaisi après la mise en ligne. QR code « Mon compte » : adresse en ligne.
- Modules : Produits 1.2.1, Chantiers 1.1.2, Achats 1.0.2 (textes et limites à 4 Mo).
- Guide : `docs/MISE-EN-LIGNE.md`.

**Vérifications** : 169 tests, typecheck, lint, compilation ✅ · `verifier:ergonomie` : 0 débordement ✅ · navigateur : réduction de photo et blocage d'un PDF de 5 Mo ✅

**Étapes restantes**
- [ ] Dépôts privés et déplacés dans `prod-kitkoncept` ; accès Claude installé sur l'organisation ; `dav-lbv` invité (propriétaire)
- [ ] Secrets d'organisation `PLATEFORME_TOKEN` et `VERCEL_TOKEN`
- [ ] Adresses des sous-modules et des vérifications mises à jour vers `prod-kitkoncept`
- [ ] Copie des données vers Supabase (`copier-vers-supabase.bat`) ; Data API désactivée
- [ ] Variables Vercel (DATABASE_URL, DIRECT_URL, AUTH_SECRET) ; première mise en ligne ; test de connexion
- [ ] Messagerie ressaisie en ligne ; offre Vercel Pro avant l'usage réel

### Socle 1.7 — prestataires, agenda collaboratif, fiches techniques, e-mails · livré et fusionné le 19/12/2026 · à valider à l'usage
Demandes de Davy (19/12) : 1. faire migrer des fournisseurs en prestataires ; 2. agenda collaboratif synchronisé entre
collaborateurs, avec alertes et rappels, relié aux fiches, sur ordinateur et téléphone ; 3. fiches produits / fiches
techniques dans « Catalogue » ; 4. envoyer des e-mails. Choix de Davy : l'application reste sur le PC (téléphones via le
Wi-Fi du bureau) ; e-mail libre depuis une fiche.

| Demande | Livré |
|---|---|
| Fournisseurs → prestataires | Bouton « Passer en prestataire » sur la fiche, ou cases à cocher dans la liste des fournisseurs puis « Passer la sélection en prestataires » (et l'inverse). Contacts, historique, documents et rendez-vous conservés ; nouveau numéro noté dans l'historique (Tiers 1.4) |
| Agenda collaboratif | Filtre Toute l'équipe / Mes rendez-vous / Agenda de… ; alerte par rendez-vous (au moment → 1 mois avant) dans la **cloche** en haut de l'écran de chaque personne concernée ; section « Rendez-vous » + « Planifier un rendez-vous » sur chaque fiche client / prospect / partenaire ; avertissement de conflit (Agenda 1.2) |
| Sur téléphone | L'application est servie sur le Wi-Fi du bureau : QR code dans « Mon compte » et dans l'Agenda ; « Ajouter à mon téléphone / Outlook » (.ics) pour un rendez-vous ou tous ses rendez-vous (6 mois, avec alertes) |
| Fiches produits / techniques | Sur l'article : photos, caractéristiques techniques, documents joints (fiche fabricant, notice, certificat…) ; « Fiche technique » imprimable / PDF avec l'en-tête de la société, prix en option (Produits 1.2) |
| E-mails | Paramètres → **Messagerie** (Gmail, Outlook, OVH ; mot de passe chiffré ; envoi de test) ; « Écrire un e-mail » sur chaque fiche tiers : destinataires de la fiche et des contacts, copie, signature, copie à soi, réponses dans votre boîte, envoi noté dans l'historique (Tiers 1.4) |

Également : `lancer-sde-koncept.bat` lance la version optimisée (plus rapide), reconstruite automatiquement après une
mise à jour ; `verifier:ergonomie` accepte `PAGES_EN_PLUS` pour contrôler aussi les pages de fiche.

Modules : Tiers 1.4.0 ([PR #5](https://github.com/kit-koncept/sde-module-tiers/pull/5)), Agenda 1.2.0 ([PR #21](https://github.com/kit-koncept/kit-koncept/pull/21)), Produits 1.2.0 ([PR #22](https://github.com/kit-koncept/kit-koncept/pull/22)).

**Vérifications** : 169 tests (3 nouveaux), typecheck, lint, compilation ✅ · `verifier:ergonomie` : 0 débordement sur 82 pages × 3 écrans ✅ ·
navigateur : passage de 2 fournisseurs en prestataires (liste) puis d'un seul (fiche) ✅ ; boîte configurée + test reçu par un serveur
de test ✅ ; e-mail depuis une fiche client reçu (destinataires, copie, répondre-à) et noté dans l'historique ✅ ; rendez-vous planifié
depuis la fiche (pré-rempli), visible sur la fiche, alerte dans la cloche, .ics valide ✅ ; photo + PDF + 5 caractéristiques, fiche
technique affichée et exportée en PDF ✅ ; QR code « Mon compte » ✅ ; aucune erreur dans la console ✅

**À valider par Davy**
- [ ] Paramètres → Messagerie configurée, e-mail de test reçu
- [ ] Un e-mail envoyé depuis une fiche client, réponse reçue dans votre boîte
- [ ] Des fournisseurs passés en prestataires
- [ ] Un rendez-vous planifié depuis une fiche, alerte vue dans la cloche par la personne concernée
- [ ] L'application ouverte sur un téléphone via le QR code (même Wi-Fi)
- [ ] Une fiche technique d'article imprimée / enregistrée en PDF

### Socle 1.6.1 — plus aucune barre de défilement · livré et fusionné le 29/11/2026 · à valider à l'usage
Remarque de Davy : barre de défilement dans le menu, tableaux serrés dans de petites cartes avec barre de défilement.

- Nouveau contrôle automatique `npm run verifier:ergonomie` : parcourt les 74 pages sur ordinateur (1366×768), portable (1280×720) et téléphone, et signale tout débordement. **Avant : 143 débordements. Après : 0.** Il est désormais obligatoire avant chaque livraison (CLAUDE.md).
- Menu : plus compact, sans champ de recherche (inutile avec 14 entrées), sans barre visible ; se resserre tout seul sur les écrans peu hauts.
- Tableaux sur téléphone : chaque ligne devient une fiche « Colonne : valeur » (toute l'application, y compris « Droits par rôle »).
- Tableaux sur ordinateur : les montants restent sur une ligne, les textes passent à la ligne ; colonnes « Objet » réduites (texte complet au survol) ; cartes côte à côte seulement quand la place le permet.
- Utilisateurs : l'email est sous le nom (une colonne de moins). Stock : « Par » intégré à « Origine / motif ».
- Calendrier et planning lisibles sur téléphone (pastilles par jour + liste du mois).

Modules : Agenda 1.1.3, Trésorerie 1.1.1, Marges 1.1.2, Ventes 1.1.1, Stock 1.1.1, Frais 1.1.2, Achats 1.0.1 (PR #14 à #20).

### Socle 1.6 — ergonomie simplifiée dans toute l'application · livré et fusionné le 29/11/2026 · à valider à l'usage
Remarques de Davy : menus pas optimisés, pas de tableau de bord général visible, affichages peu ergonomiques, impossible d'ajouter des produits en stock ; « ça vaut pour toute l'app ».
Méthode : revue des 75 pages de l'application (captures), corrections communes appliquées partout.

| Problème | Correction |
|---|---|
| Rail d'icônes + panneau presque vide (2 modules) | **Un seul menu** à gauche : titres d'espace (Pilotage, Commercial, Chantiers, Achats & stock, Finance, Administration) et modules dessous |
| Noms techniques | Noms courts : Clients & contacts, Catalogue, Dépenses & paie, Chantiers, Analyses… |
| Pas de tableau de bord général | « Tableau de bord » en tête du menu = l'accueil ; les tableaux thématiques sont dans « Analyses » |
| Actions rangées dans les onglets (Nouveau mouvement, Nouvel événement, Nouveau chantier, Nouvelle dépense) | Retirées des onglets : ce sont des boutons dans les pages |
| Onglets coupés (Ventes) | Les onglets passent à la ligne |
| Grand bloc de période en haut de chaque liste | Barre compacte sur une ligne ; « Dates libres » replié |
| Noms, emails, montants coupés sur plusieurs lignes dans les tableaux | Plus de retour à la ligne dans les cellules |
| Stock : 8 lignes vides, « CMUP », impossible d'ajouter un produit | Lignes ajoutées une à une avec recherche, **création d'un article directement depuis l'entrée**, toutes les fournitures proposées, libellés clairs ; boutons « + Entrée en stock » / « Sortie / transfert » |
| Lignes de devis / factures serrées (« Fo », deux champs pour la désignation) | Un seul champ (catalogue ou texte libre), Fourniture / Prestation en bouton, cartes sur téléphone, total TTC mis en avant |
| Avertissement « hydration » dans la console (extension du navigateur) | Neutralisé |
| Onglet mis en avant à tort sur les formulaires | Corrigé |

Modules : Produits 1.1.0, Stock 1.1.0, Agenda 1.1.2, Chantiers 1.1.1, Frais 1.1.1.

**Vérifications** : 166 tests, typecheck, lint, compilation ✅ · navigateur ordinateur et téléphone : entrée en stock avec un article existant + un article créé (« Brique creuse », retrouvé en stock et au catalogue), devis avec ligne catalogue + ligne libre « Prestation », listes, menus ✅

### Socle 1.5.1 — navigation sans doublons · livré et fusionné le 29/11/2026 · à valider à l'usage
Remarque de Davy : la même liste apparaissait jusqu'à trois fois (panneau, onglets du haut, boutons dans la page).

| Avant | Maintenant |
|---|---|
| Panneau : modules **et** leurs pages repliables | Panneau : **uniquement les modules** de l'espace |
| Onglets du haut + boutons « autres tableaux de bord » + onglets internes (Marges, Agenda) | **Uniquement les onglets du haut**, qui gardent la période choisie (mois, trimestre…) |
| Accueil : liste des tableaux de bord en bas de page | Retirée (déjà dans Pilotage → Tableaux de bord) |
| Recherche : arborescence repliée | Liste simple « page · module » |

Règle ajoutée à `docs/ARCHITECTURE.md` : un seul endroit par niveau de navigation. Modules Marges et Agenda en 1.1.1.

**Vérifications** : tests, typecheck, lint, compilation ✅ · navigateur ordinateur et téléphone : tableau de bord Commercial (une seule occurrence de chaque lien), onglets Marges conservant le trimestre, recherche « factur », tiroir mobile ✅

### Socle 1.5 — nouvelle interface « bento » et vrai tableau de bord · livré et fusionné le 29/11/2026 ([PR #8](https://github.com/kit-koncept/sde-koncept-erp/pull/8)) · à valider à l'usage
Modules mis à jour en 1.1.0 : Ventes, Trésorerie, Marges, Frais, Chantiers BTP, Agenda (widgets de l'accueil).

| Demande | Réponse |
|---|---|
| Application trop plate, pas de vrai menu catégorisé | Rail d'icônes par **espace** (Pilotage, Commercial, Achats & logistique, Finance, Chantiers, Administration) + panneau de l'espace avec les modules et leurs pages repliables ; recherche de page ; onglets en pastilles en haut de chaque module ; fil d'Ariane ; menu utilisateur |
| Responsive | Tiroir sur téléphone et tablette, tableaux défilants, sélecteur de période qui passe à la ligne |
| Style bento, inspirations fournies, shadcn/ui | Fond sauge / crème, cadre arrondi, cartes blanches très arrondies, encre sombre + lavande + vert citron, police Urbanist ; composants shadcn/ui (Card, Button, Badge, Progress, DropdownMenu) dans le noyau ; graphiques Recharts |
| Un vrai dashboard | Page d'accueil en grille bento : chiffre d'affaires (mini-courbe), encaissements, trésorerie disponible, marge brute, courbe CA / encaissements sur 8 périodes, à faire aujourd'hui, meilleurs clients, ventes par produit, chantiers en cours, derniers documents, charges par famille ; période semaine / mois / trimestre / année ; raccourcis de création ; chaque widget respecte les droits |

Fichiers Windows d'installation et de mise à jour ajoutés au dépôt (`windows/`).

**Vérifications effectuées avant livraison**
- 166 tests automatiques : ✅ · typecheck, lint, compilation : ✅
- Navigateur, ordinateur (1536 px) et téléphone (iPhone 13) : accueil et widgets, changement de période, espaces du rail, recherche « factur », onglets de module, tableaux de bord, calendrier, listes, tiroir mobile : ✅

**Checklist de validation**
- [ ] Ouvrir l'accueil, changer de période (Semaine / Mois / Trimestre / Année).
- [ ] Naviguer avec le rail d'icônes et le panneau ; rechercher une page.
- [ ] Ouvrir l'application sur un téléphone (menu ☰).
- [ ] Se connecter avec un rôle restreint (ex. Commercial) : seuls ses widgets apparaissent.

### Socle 1.4 + modules 2 à 10 (1.0.0) + Tiers 1.3 · livré le 23/11/2026 · ✅ fusionné le 29/11/2026

| # | Module | Contenu livré |
|---|---|---|
| 0 | Socle 1.4 | Comptes de trésorerie ; noyau : dates à l'heure du Gabon, calcul des documents (lignes, remises, taxes), éditeur de lignes, mise en page imprimable des documents, fichiers joints, sections de fiche |
| 1 | Tiers 1.3 | Fiche client : affiche les sections des autres modules (documents de vente, chantiers…) |
| 2 | Produits & tarifs | Catalogue (articles, prestations, ouvrages composés), catégories, coûts de revient, grilles tarifaires par client, historique des prix, import / export Excel |
| 3 | Stock | Dépôts, mouvements, coût moyen pondéré (CMUP), transferts, inventaires, valeur du stock, rotation |
| 4 | Ventes | Devis → commande → acompte → bon de livraison → facture → avoir ; documents imprimables ; encaissements ; comptes clients ; impayés ; statistiques par période |
| 5 | Achats | Commandes fournisseurs, réceptions (entrée en stock), factures fournisseurs (n° contrôlé, pièce jointe), avoirs, paiements, dettes |
| 6 | Frais & charges | Dépenses par catégorie, charges fixes récurrentes, personnel, bulletins de paie, cotisations, commissions des commerciaux |
| 7 | Trésorerie | Soldes par compte, journal, prévisionnel, opérations diverses, virements internes, rapprochement bancaire |
| 8 | Marges & statistiques | Marge brute → nette → résiduelle ; par client, produit, commercial ; évolution sur 12 mois |
| 9 | Chantiers BTP | Chantiers, planning GANTT, situations de travaux → facture brouillon (retenue de garantie), réunions, journal, fichiers et photos, intervenants |
| 10 | Agenda 360° | À faire sur 4 piliers avec rappels automatiques des modules, événements (répétition, rappel X jours avant), calendrier du mois, GANTT multi-chantiers |

Documentation de chaque module : `docs/modules/02-produits.md` à `docs/modules/10-agenda.md`.

**Vérifications effectuées avant livraison**
- 164 tests automatiques : ✅ · typecheck, lint, compilation : ✅
- Navigateur, parcours complets : import Excel du catalogue, ouvrage composé (refus des boucles), grille client ;
  entrée de stock (CMUP 4 900), refus de sortie si stock insuffisant, transfert, inventaire ;
  chaîne de vente complète avec acompte de 40 % déduit et stock 108 → 58 ; réception partielle, facture fournisseur
  avec TVA seule, doublon de n° refusé, CMUP 4 951 ; dépenses, charges fixes, paie, commission ; soldes et
  rapprochement ; marges ; chantier → situation → facture brouillon 351 000 HT avec retenue de 17 550 ;
  agenda (échéance annuelle avec rappel, réunion hebdomadaire, « Fait », calendrier, GANTT, tableaux de bord) : ✅

**Après fusion, en local** : `mettre-a-jour-sde-koncept.bat` (il récupère les modules, applique les migrations et ajoute les droits).

**Checklist de validation**
- [ ] Paramétrer les comptes de trésorerie (Administration → Comptes de trésorerie).
- [ ] Importer ou saisir quelques articles, vérifier les coûts de revient.
- [ ] Faire un devis → commande → acompte → livraison → facture, l'imprimer, enregistrer l'encaissement.
- [ ] Faire une commande fournisseur → réception → facture → paiement.
- [ ] Saisir des dépenses, une charge fixe, un bulletin de paie.
- [ ] Contrôler les soldes de trésorerie et les marges.
- [ ] Créer un chantier, son planning, une situation de travaux.
- [ ] Ouvrir l'Agenda, ajouter une échéance administrative avec rappel.
- [ ] Faire répondre le comptable à Q1, Q2, Q8, Q9.
- [ ] **Validé** → fusion des PR (plateforme #5 puis #6 ; modules : Tiers #3 puis #4).

### Socle 1.3 + Tiers 1.2 — 2e bloc de remarques (13 points) · livré le 21/11/2026 · ✅ fusionné le 29/11/2026

| # | Remarque | Réponse |
|---|---|---|
| 1 | Documents rattachés au client, retrouvables par période | Exigences E1–E3 (module Ventes) ; sélecteur de période en place depuis 1.2 |
| 2 | Colonne « lecture seule », tableaux de bord | Fait en 1.2 (légende, 6 tableaux) |
| 3 | Utilisateurs et droits réservés DG + administrateur | Fait en 1.2 |
| 4 | Téléphone / email qui débordent | Fait en 1.1 |
| 5 | Fiche Prestataires | ✅ nouvelle fiche `PRE-`, type de structure, effectif |
| 6 | Emails et sites cliquables | ✅ email → messagerie, site → navigateur (même saisi sans « https:// »), WhatsApp → wa.me |
| 7 | Métiers des fournisseurs / partenaires | ✅ liste modifiable (17 métiers de départ), choix multiple, filtre, page « Métiers » avec regroupement |
| 8 | Plusieurs numéros de téléphone | ✅ numéro principal + autant de numéros que nécessaire (fixe, mobile, WhatsApp, fax), dès la création |
| 9 | Repasser par l'onglet pour créer une nouvelle fiche | ✅ bouton « Enregistrer et créer un autre » + bouton « Nouveau … » sur chaque fiche |
| 10 | Envoi du logo | ✅ PNG / JPEG / WebP ≤ 1 Mo ; affiché dans le menu et sur la page de connexion |
| 11 | Listes lisibles, 10 lignes, Précédent / Suivant | ✅ numérotation compacte, utilisateurs, rôles, journal, listes tiers |
| 12 | Revoir les rôles | ✅ rôles Secrétariat et Chef de chantier ; création de rôles (avec copie des droits d'un rôle existant) ; droits individuels par utilisateur |
| 13 | Journal des logs | ✅ filtres utilisateur / action / élément / période, détails en clair, liens vers les éléments |

**Vérifications effectuées avant livraison**
- 76 tests automatiques : ✅ · typecheck, lint, compilation : ✅
- Installation sur une base vide (migrations + données initiales) : ✅ ; migration des rôles sur la base existante **sans perte** (utilisateurs et droits conservés) : ✅
- Navigateur : logo envoyé (menu + connexion) ; numérotation 2 pages ; rôle « Responsable achats » créé à partir de Comptabilité (7 droits copiés) ; commercial avec export accordé (fichier reçu) et création de prospect retirée (refusée) ; prestataire créé avec 2 métiers et 2 numéros via « Enregistrer et créer un autre » ; ajout d'un fax sur la fiche ; liens site / email / WhatsApp ; page Métiers → liste filtrée ; export Excel avec métiers et numéros ; journal filtré « Création » avec détails lisibles : ✅

**Après fusion, en local** : `mettre-a-jour-sde-koncept.bat` (il applique les migrations et initialise les nouveaux rôles).

**Checklist de validation**
- [ ] Envoyer le logo de SDE Koncept (Administration → Société).
- [ ] Créer un rôle (Administration → Rôles), cocher ses droits, l'attribuer à un utilisateur.
- [ ] Donner un droit individuel à un utilisateur (Utilisateurs → Droits).
- [ ] Créer 2 prestataires avec « Enregistrer et créer un autre », avec métiers et plusieurs numéros.
- [ ] Vérifier la page Métiers et le filtre par métier.
- [ ] Filtrer le journal par personne et par période.
- [ ] Valider les types de structure (Q7).
- [ ] **Validé** → fusion des PR (plateforme #5 d'abord, puis module #3).

### Socle 1.2 + Tiers 1.1 — remarques de la direction · livré le 12/11/2026 · ✅ validé

Réponse au premier bloc de remarques (droits, tableaux de bord, statistiques par période, affichage).

**Contenu livré — plateforme (socle 1.2, PR plateforme #4)**
- Rôle **Direction générale (DG)** : tous les droits, comme l'administrateur.
- **Gestion des utilisateurs et des droits réservée** à l'administrateur et à la DG (🔒) : impossible de la cocher pour un autre rôle, et refusée même si elle était présente en base.
- Page **Droits par rôle** : légende « Comment lire ce tableau » (chaque colonne est un rôle, avec sa description), droits classés dans un ordre logique, ligne réservée verrouillée.
- **6 tableaux de bord** (menu « Tableaux de bord ») avec un droit d'accès chacun. Par défaut : Global → Direction ; Commercial → Direction, Commercial ; Financier et Administratif → Direction, Comptabilité ; Technique et Délais → Direction, Technique. DG et administrateur : tous.
- **Sélecteur de période** : jour, semaine, mois, trimestre, semestre, année, dates libres ; flèches précédent / suivant ; bouton « Aujourd'hui » ; comparaison automatique avec la période précédente.
- Le menu « Tableau de bord » devient **« Accueil »** (pour ne pas le confondre avec les tableaux de bord).

**Contenu livré — module Tiers 1.1 (PR module #2)**
- Indicateurs **Commercial** : activité de la période (nouveaux prospects, prospects devenus clients, nouveaux clients, échanges), prospects par statut, relances (en retard, à 7 jours, taux de relances faites), échanges par type, activité par commercial.
- Indicateurs **Global** : portefeuille clients / prospects / fournisseurs actifs et créations de la période, activité commerciale.
- Correction : **téléphones et emails ne débordent plus** du cadre (contacts, informations, sites).

**Vérifications effectuées avant livraison**
- 58 tests automatiques (dont 11 sur les périodes, heure du Gabon comprise) : ✅
- Typecheck, lint, compilation de production : ✅
- Navigateur : compte DG (accès utilisateurs, droits, 6 tableaux) ; compte Direction (tableaux oui, utilisateurs et droits refusés) ; compte Commercial (seul le tableau Commercial ; Financier refusé) ; ligne « gérer les utilisateurs » sans case à cocher ; tableau Commercial sur mois, mois précédent, jour, semaine, trimestre, semestre, année et dates libres avec des chiffres justes ; email très long qui revient à la ligne dans le cadre : ✅

**Checklist de validation**
- [ ] Créer le compte de Bruno Ortiz avec le rôle « Direction générale (DG) ».
- [ ] Vérifier qu'un compte « Direction » n'a plus accès à Utilisateurs ni à Droits par rôle.
- [ ] Ouvrir les tableaux Commercial et Global et changer de période.
- [ ] Vérifier une fiche avec un email long.
- [ ] Valider ou corriger la liste des indicateurs prévus pour chaque tableau (Q6).
- [ ] **Validé** → fusion des PR, puis démarrage du module 2 (Produits & tarifs).

### Module 1 — Tiers v1.0.0 · livré le 01/11/2026 · ✅ validé le 01/11/2026

Dépôt `sde-module-tiers` (PR module #1) + intégration plateforme (PR #3). Détail : `docs/modules/01-tiers.md`.

**Contenu livré**
- Fiches prospects (`PRO-`), clients (`CLI-`), fournisseurs (`FOU-`) : identité (NIF, RCCM), coordonnées avec quartier et BP, type (entreprise, administration, particulier).
- Prospection : statut, origine, apporteur d'affaires ; conditions commerciales (délai, mode de règlement, plafond de crédit FCFA) ; conditions d'achat et produits fournis pour les fournisseurs ; commercial attribué.
- Contacts multiples (principal), sites multiples avec GPS et lien carte.
- Historique des échanges (appel, email, RDV, visite, courrier, WhatsApp, note) avec relances datées.
- Conversion prospect → client en gardant l'ancien numéro et tout l'historique.
- Détection des doublons (nom normalisé, NIF, email).
- Listes avec recherche, filtres (ville, statut, commercial, archivés), pagination ; export Excel (.xlsx).
- Vue d'ensemble : compteurs, relances en retard / à 7 jours, prospects par statut, derniers échanges.
- Archivage / réactivation. Tout est tracé dans le journal.
- Plateforme : routes API de module (`/api/modules/<id>/…`) pour les exports ; action « EXPORT » au journal.

**Vérifications effectuées avant livraison**
- 43 tests automatiques (dont 19 propres au module : validation, doublons, filtres, dates Gabon, export) : ✅
- Typecheck, lint, compilation de production : ✅
- Parcours navigateur complet : création d'un prospect avec contact, doublon signalé, échange avec relance (statut → Contacté), site GPS, modification (journal avant/après), relance visible sur la vue d'ensemble puis marquée faite, conversion en client (CLI-00001, ex-PRO-00001, historique conservé), recherche par nom et par contact, fournisseur, export Excel ouvert et vérifié : ✅
- Droits : un commercial ne peut ni créer/modifier un fournisseur ni exporter (y compris par appel direct) mais crée des prospects ; un comptable modifie les fournisseurs mais ne peut pas convertir un prospect : ✅

**Checklist de validation (à cocher par Davy)**
- [ ] Créer 2 ou 3 prospects réels avec leurs contacts.
- [ ] Noter un échange avec une date de relance et la retrouver dans la vue d'ensemble.
- [ ] Convertir un prospect en client et vérifier que l'historique est conservé.
- [ ] Créer un fournisseur.
- [ ] Rechercher, filtrer, exporter une liste vers Excel et l'ouvrir.
- [ ] Vérifier les droits avec un compte Commercial et un compte Comptabilité.
- [ ] Relire le code des deux PR.
- [ ] **Validé** → fusion de la PR plateforme #3, puis de la PR module #1 ; ligne passée à ✅ ; démarrage du module 2 (Produits & tarifs).

### Module 0 — Socle v1.1 : architecture modulaire · livré le 01/11/2026 · ✅ validé le 01/11/2026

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
