# Module 7 — Trésorerie

Dépôt : [kit-koncept/kit-koncept, branche `module/tresorerie`](https://github.com/kit-koncept/kit-koncept/tree/module/tresorerie) ·
monté dans `modules/tresorerie` · version **1.0.0** · dépend de **Ventes**, **Achats**, **Frais & charges**

## Rôle
Savoir à tout moment combien d'argent est disponible sur chaque compte (banques, caisses, mobile money),
d'où il vient, où il part, et combien il y en aura dans les prochains mois.

Les comptes se créent dans **Administration → Comptes de trésorerie** (socle). Les mouvements viennent :
des **encaissements clients** (Ventes), des **paiements fournisseurs** (Achats), des **dépenses, salaires et
commissions payés** (Frais), et des **opérations diverses** et **virements** saisis ici.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Soldes par compte, flux de la période, rapprochement avec les relevés | `/tresorerie` | `tresorerie.voir` |
| Journal (tous les mouvements, filtre compte / sens, solde cumulé par compte) | `/tresorerie/journal` | `tresorerie.voir` |
| Prévisionnel 3, 6 ou 12 mois, avec détail par mois | `/tresorerie/previsionnel` | `tresorerie.voir` |
| Opérations diverses (apport, emprunt, remboursement, taxes…), virements | `/tresorerie/operations` | `tresorerie.voir` (saisir : `tresorerie.saisir`) |

Droits par défaut : Direction et Comptabilité (consulter et saisir).

## Règles de gestion
- **Solde d'un compte** = solde d'ouverture + mouvements datés depuis le jour d'ouverture.
  Les règlements saisis sans compte apparaissent à part (« sans compte ») pour être corrigés.
- **Virement** `VIR-AAAA-0001` : sortie d'un compte, entrée dans l'autre, frais bancaires éventuels en plus.
- **Opération** `OPT-AAAA-0001` : entrée ou sortie, par nature ; une opération « prévue » ne compte que dans le
  prévisionnel, jusqu'à ce qu'on la marque « réalisée ».
- **Rapprochement** : on saisit le solde lu sur le relevé (ou compté en caisse) ; l'écart avec le solde calculé
  à la même date s'affiche.
- **Prévisionnel** = disponible aujourd'hui + créances clients à leur échéance − dettes fournisseurs à leur échéance
  − dépenses à payer et charges fixes à venir − salaires estimés (base + primes des salariés actifs) ± opérations prévues.
  Les échéances déjà passées comptent dans le mois en cours. Alerte si le solde prévu devient négatif.

## Tableaux de bord
Financier et Global : trésorerie disponible et prévue en fin de chacun des 3 prochains mois.

## Historique
- **1.0.0** (21/11/2026) — Première livraison.
