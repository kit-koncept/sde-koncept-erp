# Module 6 — Frais & charges

Dépôt : [kit-koncept/kit-koncept, branche `module/frais`](https://github.com/kit-koncept/kit-koncept/tree/module/frais) ·
monté dans `modules/frais` · version **1.0.0** · dépend de **Tiers**, **Ventes**

## Rôle
Toutes les charges qui ne sont pas des achats de marchandises : frais de structure, déplacements,
communication, R&D, impôts et taxes, frais financiers, dépenses directes de chantier ; charges fixes
récurrentes ; personnel et paie ; commissions des commerciaux.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Vue d'ensemble par période (familles, catégories, à payer) | `/frais` | `frais.voir` |
| Dépenses par période ; nouvelle dépense ; fiche (justificatif, paiement) | `/frais/depenses`, `/frais/depenses/nouvelle`, `/frais/depenses/<id>` | `frais.voir` / `frais.saisir` / `frais.payer` |
| Charges fixes (génération mensuelle, prévision 12 mois) | `/frais/charges-fixes` | `frais.voir` (paramétrer : `frais.parametrer`) |
| Catégories | `/frais/categories` | `frais.voir` |
| Personnel et cotisations | `/frais/personnel` | `frais.paie` |
| Paie du mois ; bulletin imprimable | `/frais/paie`, `/frais/paie/<id>` | `frais.paie` |
| Commissions | `/frais/commissions` | `frais.commissions` |

## Droits par défaut
| Droit | Direction | Comptabilité | Secrétariat |
|---|:-:|:-:|:-:|
| `frais.voir` | ✔ | ✔ | |
| `frais.saisir` | ✔ | ✔ | ✔ |
| `frais.payer` | ✔ | ✔ | |
| `frais.paie` — personnel et paie (confidentiel) | ✔ | | |
| `frais.commissions` | ✔ | ✔ | |
| `frais.parametrer` | ✔ | ✔ | |
| `frais.exporter` | ✔ | ✔ | |

## Règles de gestion
- **Dépense** `DEP-AAAA-00001` : catégorie (dans une famille), HT / TTC, bénéficiaire ou fiche fournisseur,
  pièce, justificatif (photo ou PDF ≤ 5 Mo), payée tout de suite ou « à payer » avec échéance.
  Une catégorie « directe » peut être affectée à un client (marge nette) ou à un chantier.
- **Charges fixes** : mensuelles, trimestrielles, semestrielles ou annuelles ; « Générer les charges du mois »
  crée les dépenses à payer une seule fois par échéance ; prévision sur 12 mois.
- **Paie** (simplifiée) : brut = base + primes soumises + heures sup ; cotisations = taux × brut (plafonné) ;
  net = brut − cotisations salarié − impôt retenu − avances + indemnités (transport, logement).
  ⚠️ **Taux CNSS / CNAMGS de départ indicatifs, à faire valider par le comptable** ; l'impôt (IRPP) se saisit
  sur chaque bulletin. Bulletin : à vérifier → validé → payé (plus modifiable).
- **Commissions** : par commercial, taux sur le **HT encaissé** dans le mois (part HT de chaque règlement)
  ou sur le **HT facturé** (avoirs déduits) ; recalculables tant qu'elles ne sont pas payées ; détail par facture.
- Les charges de la période = dépenses HT + coût employeur des bulletins + commissions.

## Tableaux de bord
Financier (charges par famille) ; Administratif (salaires, paie du mois, charges à payer, frais de structure).

## Services (`@sdek/module-frais/services`)
`decaissementsPeriode`, `decaissementsParCompte`, `sortiesPrevues`, `chargesParFamille`, `aPayer`,
`depensesDuChantier`, `depensesDirectesParClient`.

## Historique
- **1.0.0** (21/11/2026) — Première livraison.
