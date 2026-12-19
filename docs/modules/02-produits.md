# Module 2 — Produits & tarifs

Dépôt : [kit-koncept/kit-koncept, branche `module/produits`](https://github.com/kit-koncept/kit-koncept/tree/module/produits) ·
monté dans `modules/produits` · version **1.0.0** · dépend de **Tiers**

## Rôle
Catalogue unique de tout ce que SDE Koncept achète, vend ou réalise :
**fournitures** (matériaux, équipements), **prestations** (main d'œuvre, études, transport,
location) et **ouvrages composés** (ex. 1 m³ de béton = ciment + sable + main d'œuvre).
Les devis, commandes et factures (Ventes, Achats) prennent leurs lignes dans ce catalogue.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Vue d'ensemble (compteurs, marges faibles, derniers prix) | `/produits` | `produits.voir` |
| Catalogue (recherche, filtres, 10 par page) | `/produits/articles` | `produits.voir` |
| Fiche article (prix, marge, composition, prix par grille, historique) | `/produits/articles/<id>` | `produits.voir` |
| Nouvel article / modifier | `/produits/nouveau`, `/produits/articles/<id>/modifier` | `produits.gerer` |
| Catégories | `/produits/categories` | `produits.voir` (modifier : `produits.gerer`) |
| Grilles tarifaires | `/produits/grilles`, `/produits/grilles/<id>` | `produits.tarifs` |
| Import Excel | `/produits/import` | `produits.exporter` + `produits.gerer` |
| Export Excel / modèle d'import | `/api/modules/produits/export`, `/api/modules/produits/modele-import` | `produits.exporter` |

## Droits par défaut
| Droit | Direction | Commercial | Comptabilité | Secrétariat | Technique | Chef de chantier | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `produits.voir` — catalogue et prix de vente | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `produits.gerer` — articles, catégories, compositions | ✔ | | ✔ | | | | |
| `produits.couts` — prix d'achat, coûts de revient, marges | ✔ | | ✔ | | | | |
| `produits.tarifs` — grilles tarifaires | ✔ | | | | | | |
| `produits.exporter` — export / import Excel | ✔ | | ✔ | | | | |

Sans `produits.couts`, une personne ne voit ni les prix d'achat, ni les coûts, ni les marges (écran et export).

## Données
| Table | Contenu |
|---|---|
| `produits_articles` | Référence (`ART-00001` ou saisie), type, désignation, catégorie, unité, prix d'achat, frais d'approche %, prix de vente, coefficient (ouvrages), fournisseur (fiche Tiers), suivi en stock, seuil d'alerte |
| `produits_composants` | Composition des ouvrages (quantité pour 1 unité d'ouvrage) |
| `produits_categories` | Familles (12 de départ : gros œuvre, électricité, main d'œuvre…) |
| `produits_grilles`, `produits_prix_grilles`, `produits_grilles_clients` | Grilles tarifaires, prix spécifiques, client → grille |
| `produits_historique_prix` | Chaque changement de prix (date, ancien/nouveau, motif, auteur) |

## Règles de gestion
- **Coût de revient** = prix d'achat × (1 + frais d'approche %). Pour un ouvrage : somme des coûts des
  composants × quantités (un ouvrage peut contenir un autre ouvrage). Une composition en boucle est refusée.
- **Marge** : taux de marque = (prix de vente − coût) / prix de vente ; coefficient = prix de vente / coût.
  La vue d'ensemble signale les articles sous 10 % de marque ou vendus à perte.
- **Ouvrages** : prix de vente libre, ou coût × coefficient (bouton « Recalculer »).
- **Grilles** : un client sans grille paie le tarif de base. Une grille applique une remise générale,
  remplacée par un prix spécifique quand il existe. Un client a au plus une grille.
- **Nature sur les documents** : une fourniture est facturée en « Fourniture » (TVA sur fournitures),
  une prestation ou un ouvrage en « Prestation » (taxes sur prestations), modifiable ligne par ligne.
- **Import Excel** : création ou mise à jour par référence ; titres de colonnes reconnus avec variantes
  (Code, Libellé, Famille, PA, PV…) ; catégories créées au besoin ; prix d'achat ignoré sans le droit « coûts ».
- **Archivage** plutôt que suppression.

## Services pour les autres modules (`@sdek/module-produits/services`)
`catalogueDocuments({ usage: "vente" | "achat", tiersId })` (articles pour l'éditeur de lignes, au prix de la grille du client),
`chargerCouts()`, `grilleDuClient()`, `articlesParId()`, `articlesGeresEnStock()`.

## Fiche produit et fiche technique (1.2)
- Sur la fiche article : **photos** (la première est la photo principale, modifiable), **caractéristiques techniques**
  (libellé / valeur, ordre de saisie) et **documents joints** (PDF, Word, Excel, images ; 10 Mo max ; stockés en base).
- **Fiche technique** (`/produits/articles/:id/fiche-technique`) : document imprimable / PDF avec l'en-tête de la société ;
  le prix de vente n'apparaît que si on clique « Afficher le prix ».
- Tables `produits_caracteristiques` et `produits_fichiers` ; fichiers servis par `/api/modules/produits/fichiers/:id`.

## Historique
- **1.2.0** (19/12/2026) — Photos, caractéristiques techniques, documents joints, fiche technique imprimable.
- **1.1.0** (29/11/2026) — Services pour le module Stock (création d'article depuis une entrée de stock).
- **1.0.0** (21/11/2026) — Première livraison.
