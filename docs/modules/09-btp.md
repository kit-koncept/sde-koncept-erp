# Module 9 — Chantiers BTP

Dépôt : [kit-koncept/kit-koncept, branche `module/btp`](https://github.com/kit-koncept/kit-koncept/tree/module/btp) ·
monté dans `modules/btp` · version **1.0.0** · dépend de **Tiers**, **Ventes**, **Achats**, **Frais & charges**, **Stock**

## Rôle
Suivre chaque chantier de la préparation à la réception : planning, avancement, facturation à l'avancement
(situations de travaux), réunions, journal, photos et documents, sous-traitants, coûts et marge.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Chantiers (actifs / par statut, avancement, retard) | `/btp` | `btp.voir` |
| Nouveau / modifier | `/btp/nouveau`, `/btp/chantiers/<id>/modifier` | `btp.gerer` |
| Chantier : résumé et coûts · planning (GANTT) · situations · réunions · journal · photos et documents · intervenants | `/btp/chantiers/<id>?onglet=…` | `btp.voir` (saisir : `btp.suivre`) |
| Situation de travaux imprimable | `/btp/situations/<id>` | `btp.voir` |
| Section « Chantiers » sur la fiche client | — | `btp.voir` |

## Droits par défaut
| Droit | Direction | Commercial | Comptabilité | Secrétariat | Technique | Chef de chantier | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `btp.voir` | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| `btp.suivre` — planning, avancement, réunions, journal, photos | ✔ | | | | ✔ | ✔ | |
| `btp.gerer` — créer, modifier, intervenants, supprimer fichiers | ✔ | | | | ✔ | | |
| `btp.situations` | ✔ | | ✔ | | ✔ | | |

## Règles de gestion
- **Chantier** `CHA-AAAA-001` : client, marché (commande ou devis accepté du module Ventes → montant HT repris),
  adresse et GPS (lien carte), chef de chantier, conducteur, dépôt de stock, permis, dates prévues / réelles,
  budget de coûts, retenue de garantie. Statuts : étude, préparation, en cours, suspendu, réceptionné, clos
  (le début / la fin réels se remplissent au passage « en cours » / « réceptionné »).
- **Planning** : tâches avec lot, dates, avancement, poids, dépendance, responsable, sous-traitant ; jalons.
  Avancement global = moyenne pondérée par le poids. **GANTT** : barres, avancement, aujourd'hui, retards en rouge.
  Une tâche est « en retard » si sa fin est dépassée ou si son avancement a plus de 20 points de retard sur le temps écoulé.
- **Situations de travaux** : pour chaque poste du marché, % cumulé ; montant de la situation = marché × (cumulé − précédent).
  Retenue de garantie calculée. Option : **facture de situation créée en brouillon** dans Ventes (quantités au prorata,
  liées aux lignes de la commande → suivi « facturé »), avec la retenue en mention.
  ⚠️ Sur un même marché, facturer soit par situations, soit par factures classiques, pas les deux.
- **Coûts** : achats rattachés, matériaux sortis du stock pour le chantier, dépenses directes ; marge sur facturé ;
  alerte si le budget est dépassé.
- **Journal** (note, avancement, incident, sécurité, météo, visite, livraison, effectif) ; changements d'avancement et de statut notés automatiquement.
- **Photos et documents** (8 Mo par fichier, envoi multiple depuis le téléphone) : photos en galerie, documents par catégorie.
- **Intervenants** : prestataires et fournisseurs avec leurs métiers (exigence E5), rôle, montant convenu.

## Tableaux de bord
Technique (chantiers en cours, avancement, fin prévue) ; Délais (tâches en retard, prochains jalons) ; Global.

## Services (`@sdek/module-btp/services`)
`planningChantiers`, `reunionsEntre`, `echeancesTaches`, `listeChantiers` (utilisés par l'Agenda).

## Historique
- **1.0.0** (23/11/2026) — Première livraison.
