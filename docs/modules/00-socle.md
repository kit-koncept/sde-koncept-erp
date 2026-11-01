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
| Droits par rôle | `/parametres/droits` | `utilisateurs.gerer` |
| Journal d'activité | `/journal` | `journal.voir` |

## Rôles et droits

| Droit | Admin | Direction | Commercial | Comptabilité | Technique | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Tableau de bord | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Voir les paramètres | ✔ | ✔ | ✔ | ✔ | | |
| Modifier les paramètres | ✔ | ✔ | | | | |
| Gérer les utilisateurs | ✔ | | | | | |
| Journal d'activité | ✔ | ✔ | | | | |

Ce sont les droits **par défaut**. Depuis la v1.1, les droits sont enregistrés en base
(tables `permissions` et `droits_roles`) : chaque module déclare les siens dans son
manifeste, et l'administrateur les ajuste dans **Droits par rôle**.

## Tables
`utilisateurs`, `societe` (1 ligne), `taxes`, `sequences_documents`, `journal_audit`,
`permissions`, `droits_roles`.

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

## Historique
- **1.0.0** (01/11/2026) — Première livraison, validée.
- **1.1.0** (01/11/2026) — Architecture modulaire : noyau `@sdek/noyau`, modules en
  dépôts séparés, routeur des modules, droits par rôle en base et page d'administration.
