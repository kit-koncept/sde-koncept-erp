# Module 8 — Marges & statistiques

Dépôt : [kit-koncept/kit-koncept, branche `module/marges`](https://github.com/kit-koncept/kit-koncept/tree/module/marges) ·
monté dans `modules/marges` · version **1.0.0** · dépend de **Ventes**, **Frais & charges** · aucune table propre (lecture seule)

## Rôle
Mesurer ce que rapportent les ventes, par période (jour → année, dates libres) avec comparaison à la période précédente.

| Niveau | Calcul |
|---|---|
| **Marge brute** | CA HT facturé (factures − avoirs + acomptes non encore déduits) − coût de revient des ventes |
| **Marge nette** | marge brute − charges directes (dépenses des catégories « directes » : location d'engins, main d'œuvre journalière… ; commissions) |
| **Marge résiduelle** | marge nette − frais de structure (toutes les autres charges : loyers, salaires, impôts, communication…) |

Le **coût de revient** de chaque ligne est celui du catalogue (prix d'achat + frais d'approche, ou composition de
l'ouvrage) **figé au moment de la vente** : un changement de prix ultérieur ne réécrit pas l'historique.

## Pages
| Page | Adresse |
|---|---|
| Synthèse : cascade, taux, période précédente, évolution sur 12 mois | `/marges` |
| Par client (avec dépenses directes affectées au client → marge nette client) | `/marges/clients` |
| Par produit / prestation (tri par marge, CA ou taux le plus faible) | `/marges/produits` |
| Par commercial | `/marges/commerciaux` |

Droit unique `marges.voir` : Direction et Comptabilité.

## Limites connues
- Factures d'acompte, lignes saisies hors catalogue ou articles sans prix d'achat : pas de coût → la marge brute
  est surestimée ; la page le signale.

## Tableaux de bord
Financier et Global : marges brute, nette et résiduelle de la période avec leur taux.

## Historique
- **1.0.0** (21/11/2026) — Première livraison.
