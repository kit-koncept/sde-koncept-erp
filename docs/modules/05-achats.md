# Module 5 — Achats

Dépôt : [kit-koncept/kit-koncept, branche `module/achats`](https://github.com/kit-koncept/kit-koncept/tree/module/achats) ·
monté dans `modules/achats` · version **1.0.0** · dépend de **Tiers**, **Produits & tarifs**, **Stock**

## Rôle
Commandes aux fournisseurs et prestataires, réceptions (entrées en stock), factures et avoirs
fournisseurs, paiements et dettes.

```
Commande fournisseur ──► Réception (entrée en stock) ──► Facture fournisseur ──► Avoir
          └──────────────► Facture fournisseur (reste à facturer)
```

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Vue d'ensemble par période | `/achats` | `achats.voir` |
| Commandes, réceptions, factures, avoirs — par période | `/achats/commandes`, `/achats/receptions`, `/achats/factures`, `/achats/avoirs` | `achats.voir` |
| Document (aperçu imprimable, suivi, paiements, pièce jointe, historique) | `/achats/documents/<id>` | `achats.voir` |
| Nouveau document (choix du fournisseur par **métier**) | `/achats/nouveau` | selon le type |
| Dettes fournisseurs (échéancier) | `/achats/dettes` | `achats.voir` |
| Export Excel ; pièce jointe | `/api/modules/achats/export/<liste>`, `/api/modules/achats/fichier/<id>` | `achats.exporter` ; `achats.voir` |
| Section « Achats » sur la fiche fournisseur | — | `achats.voir` |

## Droits par défaut
| Droit | Direction | Comptabilité | Secrétariat | Technique | Chef de chantier | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| `achats.voir` | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `achats.commander` | ✔ | ✔ | | ✔ | | |
| `achats.receptionner` — entrée en stock | ✔ | | ✔ | ✔ | ✔ | |
| `achats.factures` — factures et avoirs fournisseurs | ✔ | ✔ | | | | |
| `achats.payer` | ✔ | ✔ | | | | |
| `achats.exporter` | ✔ | ✔ | | | | |

## Données
`achats_documents` (type, n° interne, n° du fournisseur, fournisseur, dates, objet, chantier, dépôt, taxes facturées,
totaux, pièce jointe), `achats_lignes` (avec ligne de commande d'origine), `achats_paiements`, `achats_historique`.

## Règles de gestion
- Numéros internes `CF-`, `BR-`, `FF-`, `AF-` + année ; la facture garde aussi le **n° du fournisseur**
  (obligatoire, et refusé s'il est déjà enregistré pour ce fournisseur : pas de double saisie).
- **Taxes facturées** : on coche les taxes que le fournisseur applique réellement (ex. TVA sans CSS).
- **Réception** : les articles suivis en stock entrent dans le dépôt au prix de la commande (le CMUP se met à jour).
  Annuler une réception retire la marchandise du stock. Option : reporter les prix payés dans le catalogue
  (historique des prix gardé).
- **Suivi** de la commande ligne à ligne : reçu, facturé, reste à recevoir.
- **Contrôle** : écart en % entre la facture et la commande affiché sur la facture.
- **Échéance** = date + délai de paiement du fournisseur (fiche Tiers), sinon 30 jours.
- Une facture payée ne s'annule pas (avoir fournisseur).

## Tableaux de bord
Financier (achats facturés, paiements, dettes) ; Technique et Délais (commandes en attente de livraison).

## Services (`@sdek/module-achats/services`)
`paiementsPeriode`, `paiementsParCompte`, `facturesPeriode`, `dettes`, `achatsDuChantier`, `rattacherAuChantier`.

## Historique
- **1.0.0** (21/11/2026) — Première livraison.
