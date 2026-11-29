# Module 4 — Ventes

Dépôt : [kit-koncept/kit-koncept, branche `module/ventes`](https://github.com/kit-koncept/kit-koncept/tree/module/ventes) ·
monté dans `modules/ventes` · version **1.0.0** · dépend de **Tiers**, **Produits & tarifs**, **Stock**

## Rôle
Toute la chaîne commerciale, du devis à l'encaissement, rattachée au client (exigences E1 à E3) :

```
Devis ──► Commande ──► Facture d'acompte
  │          ├──► Bon de livraison (sortie de stock) ──► Facture
  │          └──► Facture (reste à facturer, acomptes déduits) ──► Avoir
  └──► Facture directe (petits travaux)
```

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Vue d'ensemble par période (E3) | `/ventes` | `ventes.voir` |
| Devis, commandes, acomptes, bons de livraison, factures, avoirs — par période (E2) | `/ventes/devis`, `/ventes/commandes`, `/ventes/acomptes`, `/ventes/livraisons`, `/ventes/factures`, `/ventes/avoirs` | `ventes.voir` |
| Document (aperçu imprimable, actions, suivi, règlements, historique) | `/ventes/documents/<id>` | `ventes.voir` |
| Nouveau document / modifier un brouillon | `/ventes/nouveau`, `/ventes/documents/<id>/modifier` | selon le type (voir droits) |
| Comptes clients ; compte d'un client par période (E1) | `/ventes/clients`, `/ventes/clients/<id>` | `ventes.voir` |
| Encaissements par période | `/ventes/encaissements` | `ventes.voir` |
| Impayés par ancienneté | `/ventes/impayes` | `ventes.encaisser` |
| Export Excel d'une liste | `/api/modules/ventes/export/<liste>` | `ventes.exporter` |
| Section « Documents de vente » sur la fiche client (module Tiers) | — | `ventes.voir` |

## Droits par défaut
| Droit | Direction | Commercial | Comptabilité | Secrétariat | Technique | Chef de chantier | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `ventes.voir` | ✔ | ✔ | ✔ | ✔ | | | ✔ |
| `ventes.devis` — devis et commandes | ✔ | ✔ | | ✔ | | | |
| `ventes.livrer` — bons de livraison | ✔ | | | ✔ | ✔ | ✔ | |
| `ventes.facturer` — factures, acomptes, avoirs | ✔ | | ✔ | | | | |
| `ventes.encaisser` — règlements, impayés, relances | ✔ | | ✔ | | | | |
| `ventes.marges` — coût et marge sur les documents | ✔ | | ✔ | | | | |
| `ventes.exporter` | ✔ | | ✔ | | | | |

## Données
| Table | Contenu |
|---|---|
| `ventes_documents` | Type, numéro, statut, client (fiche Tiers + coordonnées figées), dates (document, validité, échéance, livraison), objet, référence client, commercial, document d'origine, dépôt (BL), conditions, mentions, notes internes, totaux et taxes figés, acomptes déduits, coût |
| `ventes_lignes` | Article (catalogue) ou saisie libre, nature fourniture / prestation, quantité, PU HT, remise, montant, coût unitaire, ligne de commande d'origine, titres de section |
| `ventes_reglements` | Encaissements (date, montant, mode, compte de trésorerie, référence) |
| `ventes_imputations` | Factures d'acompte déduites d'une facture |
| `ventes_historique` | Chaque événement du document (création, modification, émission, envoi, acceptation, transformation, règlement, relance, annulation) |

## Règles de gestion
- **Brouillon puis émission** : un document se crée en brouillon (modifiable, sans numéro). « Valider et numéroter »
  attribue le numéro définitif (`DEV-`, `CMD-`, `ACP-`, `BL-`, `FAC-`, `AV-` + année), fige le client, les taxes du
  jour et les totaux. Pas de trou de numérotation : le numéro est pris dans la même transaction.
- **Prix** : les articles sont proposés au prix de la **grille tarifaire du client** (module Produits), modifiables.
  Les taxes viennent de *Administration → Taxes* (TVA, CSS, TPS…), selon la nature de chaque ligne.
- **Transformations** : devis → commande / acompte / facture ; commande → acompte / bon de livraison / facture ;
  bon de livraison → facture ; facture → avoir. La commande suit, ligne par ligne, les quantités **livrées** et **facturées**
  (« reste à livrer », « reste à facturer »). Transformer un devis en commande le marque « accepté ».
- **Acompte** : en % ou en montant HT, réparti entre fournitures et prestations au prorata de la commande pour
  garder la bonne assiette de taxes. À l'émission de la facture, les acomptes émis sur la même commande sont
  **déduits** (« Acompte ACP-… déduit », « Reste à payer »).
- **Bon de livraison** : à l'émission, les articles suivis en stock sortent du dépôt choisi (refus si stock insuffisant,
  sauf « Autoriser un stock négatif »). Annuler un bon remet la marchandise en stock. Les prix ne sont pas imprimés.
- **Facture émise** : ne se modifie ni ne s'annule (obligation légale) : on la corrige par un **avoir**.
- **Reste dû** = net à payer − acomptes déduits − règlements − avoirs. Statut de paiement : non réglé, en partie, réglé.
- **Impayés** : par ancienneté du retard (non échu, 1–30, 31–60, 61–90, + de 90 jours) ; relances notées sur la facture.
- **Chiffre d'affaires facturé HT** = factures − avoirs + factures d'acompte pas encore déduites (chaque vente comptée une fois).
- **Impression** : bouton « Imprimer / PDF » (en-tête avec logo et coordonnées de *Société*, bloc client, lignes,
  taxes, montant en lettres pour les factures, zones de signature pour devis, commande et BL, pied de page).

## Tableaux de bord
- **Commercial** : devis émis et acceptés, taux de transformation, commandes ; CA par commercial.
- **Financier** : CA facturé, encaissements, avoirs ; créances par ancienneté.
- **Global** : CA facturé, encaissements, avoirs. **Délais** : créances échues.

## Services pour les autres modules (`@sdek/module-ventes/services`)
`encaissementsPeriode`, `encaissementsParCompte`, `documentsFactures`, `lignesFacturees`, `aEncaisser`, `etatPaiement`,
`commandesDuClient`, `rattacherAuChantier`, `documentsDuChantier`.

## Historique
- **1.0.0** (21/11/2026) — Première livraison.
