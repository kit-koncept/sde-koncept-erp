# Module 3 — Stock

Dépôt : [kit-koncept/kit-koncept, branche `module/stock`](https://github.com/kit-koncept/kit-koncept/tree/module/stock) ·
monté dans `modules/stock` · version **1.0.0** · dépend de **Produits & tarifs**

## Rôle
Suivre les quantités et la valeur des fournitures « suivies en stock » (case à cocher sur la fiche
catalogue), dans un ou plusieurs dépôts : magasin, stocks de chantier, véhicules.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| État du stock (quantités, alertes, valeur) | `/stock` | `stock.voir` (valeur : `stock.valeur`) |
| Stock d'un article (par dépôt, historique) | `/stock/articles/<id>` | `stock.voir` |
| Mouvements (par période, filtres) | `/stock/mouvements` | `stock.voir` |
| Nouveau mouvement : entrée, sortie, transfert | `/stock/mouvement` | `stock.mouvementer` |
| Inventaires (ouverture, comptage, feuille imprimable, validation) | `/stock/inventaires` | `stock.voir` (faire : `stock.inventaire`) |
| Rotation (par période, couverture, articles dormants) | `/stock/rotation` | `stock.valeur` |
| Dépôts | `/stock/depots` | `stock.voir` (gérer : `stock.depots`) |
| Export Excel | `/api/modules/stock/export` | `stock.exporter` |

## Droits par défaut
| Droit | Direction | Commercial | Comptabilité | Secrétariat | Technique | Chef de chantier | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `stock.voir` | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `stock.mouvementer` | ✔ | | | | ✔ | ✔ | |
| `stock.inventaire` | ✔ | | ✔ | | | | |
| `stock.valeur` — valeur, coûts, rotation | ✔ | | ✔ | | | | |
| `stock.depots` | ✔ | | | | | | |
| `stock.exporter` | ✔ | | ✔ | | | | |

## Données
| Table | Contenu |
|---|---|
| `stock_depots` | Dépôts (code, nom, type, responsable, par défaut). « Magasin principal » créé à l'installation. |
| `stock_situations` | Quantité par article et par dépôt |
| `stock_valorisations` | Quantité totale et CMUP par article |
| `stock_mouvements` | Chaque mouvement : n° `MVT-AAAA-00001`, date, type, origine, quantité signée, coût, valeur, stock et CMUP après, document lié |
| `stock_inventaires`, `stock_inventaires_lignes` | Inventaires `INV-AAAA-001` : quantité théorique, comptée, commentaire |

## Règles de gestion
- **Valorisation au CMUP** (coût moyen unitaire pondéré) : à chaque entrée,
  CMUP = (stock × CMUP + quantité × coût d'entrée) ÷ (stock + quantité). Les sorties sont valorisées au CMUP.
  Avant toute entrée, le coût de référence est le prix d'achat du catalogue (+ frais d'approche).
- **Stock insuffisant** : une sortie ou un transfert supérieur au stock du dépôt est refusé, avec le détail
  (disponible / demandé). Case « Autoriser un stock négatif » pour une marchandise sortie avant d'être saisie.
- **Transfert** : départ et arrivée liés par un n° `TRF-AAAA-0001` ; la valeur du stock ne change pas.
- **Inventaire** : les quantités théoriques sont figées à l'ouverture ; à la validation, l'écart est
  recalculé avec le stock du moment et passé en « ajustement d'inventaire » au CMUP. Toutes les lignes
  doivent être comptées. Feuille de comptage imprimable.
- **Alertes** : rupture (≤ 0) et « sous le seuil » (seuil d'alerte de la fiche catalogue, sur le stock total).
- **Rotation** = coût des sorties de la période ÷ valeur moyenne du stock ; **couverture** = jours de
  consommation couverts par le stock de fin de période ; **articles dormants** = en stock sans sortie.
- Les modules Ventes (bons de livraison), Achats (réceptions) et Chantiers (consommations) écrivent dans le
  stock par les services du module (`enregistrerMouvements`, `transferer`, `contrePasserDocument`).

## Tableaux de bord
- **Technique** : ruptures et alertes ; valeur du stock, entrées et sorties de la période.
- **Financier** : valeur du stock, entrées et sorties, comparées à la période précédente.

## Historique
- **1.0.0** (21/11/2026) — Première livraison.
