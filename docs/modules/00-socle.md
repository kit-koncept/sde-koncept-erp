# Module 0 — Socle (plateforme hôte)

## Rôle
Fondations communes à tous les modules : sécurité, utilisateurs, paramètres de la
société, taxes, numérotation des documents, journal d'activité, registre des modules.

## Pages
| Page | Adresse | Droit requis |
|---|---|---|
| Connexion | `/connexion` | — |
| Tableau de bord | `/` | `tableau_de_bord.voir` |
| Mon compte (mot de passe) | `/mon-compte` | connecté |
| Société | `/parametres/societe` | `parametres.voir` (modifier : `parametres.gerer`) |
| Taxes | `/parametres/taxes` | idem |
| Numérotation | `/parametres/numerotation` | idem |
| Utilisateurs | `/utilisateurs` | `utilisateurs.gerer` |
| Rôles | `/parametres/roles` | `utilisateurs.gerer` |
| Droits par rôle | `/parametres/droits` | `utilisateurs.gerer` |
| Droits d'un utilisateur | `/utilisateurs/<id>/droits` | `utilisateurs.gerer` |
| Journal d'activité | `/journal` | `journal.voir` |
| Tableaux de bord | `/tableaux-de-bord/<global\|commercial\|financier\|administratif\|technique\|delais>` | `tableau_de_bord.<id>` |

## Rôles et droits

Les rôles sont enregistrés en base (table `roles`) :
- **Administrateur** et **Direction générale (DG)** : tous les droits d'office (rôles « système »).
- Rôles de base : Direction, Commercial, Comptabilité, **Secrétariat**, Technique / Chantier,
  **Chef de chantier**, Consultation seule. Renommables et désactivables, pas supprimables.
- **Rôles créés** depuis *Administration → Rôles*, éventuellement en copiant les droits d'un rôle existant.

Droits d'un utilisateur = droits de son rôle **+ droits accordés − droits retirés** individuellement
(*Utilisateurs → Droits*). 🔒 « Gérer les utilisateurs et les droits » reste réservé à l'administrateur et à la DG.

| Droit | Direction | Commercial | Comptabilité | Technique | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|
| Page d'accueil | ✔ | ✔ | ✔ | ✔ | ✔ |
| Tableau Global | ✔ | | | | |
| Tableau Commercial | ✔ | ✔ | | | |
| Tableaux Financier, Administratif | ✔ | | ✔ | | |
| Tableaux Technique, Délais | ✔ | | | ✔ | |
| Voir les paramètres | ✔ | ✔ | ✔ | | |
| Modifier les paramètres | ✔ | | | | |
| 🔒 Gérer les utilisateurs et les droits | réservé administrateur et DG | | | | |
| Journal d'activité | ✔ | | | | |

Ce sont les droits **par défaut**. Depuis la v1.1, les droits sont enregistrés en base
(tables `permissions` et `droits_roles`) : chaque module déclare les siens dans son
manifeste, et l'administrateur les ajuste dans **Droits par rôle**.

## Tableaux de bord et périodes

Chaque tableau s'analyse par **jour, semaine (lundi → dimanche), mois, trimestre,
semestre, année ou dates libres**, à l'heure du Gabon, avec comparaison à la période
précédente. Les modules y ajoutent leurs indicateurs (`indicateurs` dans `index.ts`).

Contenu prévu (à valider, question Q6 de `SUIVI.md`) :

| Tableau | Indicateurs | Disponible |
|---|---|---|
| Global | Portefeuille tiers, activité commerciale | ✅ Tiers |
| | CA facturé, encaissements, trésorerie, marge, chantiers en cours | Ventes, Trésorerie, Marges, BTP |
| Commercial | Nouveaux prospects, conversions, échanges, relances, prospects par statut, activité par commercial | ✅ Tiers |
| | Devis émis / acceptés / taux de transformation, commandes, CA par client et par produit | Ventes, Marges |
| Financier | Factures émises, encaissements, impayés et retards, trésorerie disponible et prévisionnelle, marges brute / nette / résiduelle, frais par catégorie | Ventes, Achats, Frais, Trésorerie, Marges |
| Administratif | Échéances (permis, déclarations, assurances), frais de structure, salaires et commissions | Frais, BTP, Agenda |
| Technique | Chantiers en cours, avancement, réunions, stock et alertes, approvisionnements | BTP, Stock, Achats |
| Délais de réalisation | Jalons tenus / en retard, retards moyens, livraisons, situations de travaux | BTP, Agenda, Ventes |

## Tables
`utilisateurs`, `societe` (1 ligne), `taxes`, `sequences_documents`, `journal_audit`,
`permissions`, `roles`, `droits_roles`, `droits_utilisateurs`.

## Règles de gestion
- **Sécurité** : mot de passe ≥ 8 caractères avec lettre et chiffre, chiffré (bcrypt).
  Session dans un cookie signé `httpOnly`, valable 10 h. Rôle et statut relus en
  base à chaque page : une désactivation est immédiate.
- **Dernier administrateur** : impossible de le désactiver ou de changer son rôle.
- **Taxes** : `assiette` = fournitures, prestations ou total ; `sens` = ajoutée au
  total ou retenue à la source (déduite du net à payer). Arrondi au FCFA par ligne de taxe.
- **Numérotation** : verrou en base (`SELECT … FOR UPDATE`) ⇒ jamais de doublon même
  avec plusieurs utilisateurs simultanés. Appelée dans la même transaction que la
  création du document ⇒ pas de trou si la création échoue.
- **Journal** : connexion, échec de connexion, création, modification,
  (dés)activation, changement de mot de passe — avec l'auteur et le détail avant/après.

## API du noyau pour les modules (`@sdek/noyau/*`)
```ts
exigerPermission("tiers.gerer")                 // dans chaque page / action
prochainNumeroDocument("DEVIS", tx)             // "DEV-2026-0001"
calculerTotaux({ fournituresHT, prestationsHT }, taxes)
formatFCFA(1234567)                             // "1 234 567 FCFA"
journaliser({ utilisateurId, action, entite, entiteId, details })
```

## Autres fonctions (1.3)
- **Logo** de la société (PNG / JPEG / WebP ≤ 1 Mo), stocké en base, servi par `/api/societe/logo`.
- **Listes paginées** à 10 lignes (`@sdek/noyau/pagination` + `BarrePagination`).
- **Journal** : filtres utilisateur, action, élément, période ; détails en clair ; lien vers l'élément.
- Les modules déclarent leurs **compteurs de numérotation** (`sequences`) et les **noms de leurs éléments** (`entites`) dans le manifeste.

## Messagerie, alertes, accès téléphone (1.7)
- **Paramètres → Messagerie** : serveur d'envoi (préréglages Gmail, Outlook / Microsoft 365, OVH), adresse de l'expéditeur,
  mot de passe chiffré (AES-256-GCM, jamais réaffiché), envoi d'un test. Réservé à `parametres.gerer`.
- **Cloche** en haut de l'écran : alertes fournies par les modules (`notifications`), actualisées chaque minute.
- **Téléphones du bureau** : `npm run start:reseau` (utilisé par `lancer-sde-koncept.bat`) sert l'application sur le
  réseau local ; « Mon compte » affiche l'adresse et un QR code. Le cookie de session n'exige HTTPS que si
  l'application est servie en HTTPS.
- `lancer-sde-koncept.bat` lance désormais la version optimisée (`next start`), reconstruite automatiquement après
  chaque mise à jour.

## Mise en ligne (1.8)
Voir `docs/MISE-EN-LIGNE.md` : base Supabase (`DIRECT_URL` pour les migrations), mise en ligne Vercel depuis GitHub
(`.github/workflows/mise-en-ligne.yml`, `scripts/deployer-base.cjs`), sécurisation Supabase (`scripts/securiser-supabase.sql`),
réduction automatique des photos dans le navigateur (`@sdek/noyau/ui/reduction-photos`, montée dans la coque), 4 Mo par envoi.

## Historique
- **1.8.0** (19/12/2026) — Préparation de la mise en ligne : Supabase, Vercel, organisation GitHub ; photos réduites
  automatiquement ; mot de passe de messagerie à ressaisir signalé clairement ; copie des données du PC vers Supabase.
- **1.7.0** (19/12/2026) — Messagerie (envoi d'e-mails), cloche d'alertes, accès depuis les téléphones du Wi-Fi
  (QR code), lancement en version optimisée.
- **1.3.0** (21/11/2026) — Rôles personnalisables, Secrétariat et Chef de chantier, droits individuels ; logo ;
  pagination 10 ; numérotation compacte ; journal filtrable et lisible ; séquences et entités déclarées par les modules.
- **1.2.0** (12/11/2026) — Rôle Direction générale ; gestion des utilisateurs réservée ; légende des droits ;
  6 tableaux de bord avec sélecteur de période ; menu « Accueil ».
- **1.0.0** (01/11/2026) — Première livraison, validée.
- **1.1.0** (01/11/2026) — Architecture modulaire : noyau `@sdek/noyau`, modules en
  dépôts séparés, routeur des modules, droits par rôle en base et page d'administration.
