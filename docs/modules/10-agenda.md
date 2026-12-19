# Module 10 — Agenda 360° & planning

Dépôt : [kit-koncept/kit-koncept, branche `module/agenda`](https://github.com/kit-koncept/kit-koncept/tree/module/agenda) ·
monté dans `modules/agenda` · version **1.0.0** · dépend de **Tiers**, **Ventes**, **Achats**, **Frais & charges**, **Chantiers BTP**

## Rôle
Rassembler en un seul endroit tout ce qui doit être fait, sur **4 piliers** :

| Pilier | Rappels automatiques (lus dans les modules) | Événements saisis (exemples) |
|---|---|---|
| **Commercial** | relances clients prévues (Tiers), devis qui expirent (Ventes) | rendez-vous client, réunion commerciale |
| **Financier** | factures clients à encaisser (Ventes), factures fournisseurs à payer (Achats), charges à payer (Frais) | déclaration de TVA, échéance d'emprunt |
| **Technique** | fins de tâches et jalons, réunions et prochaines réunions de chantier (Chantiers) | visite de chantier, contrôle technique |
| **Administratif** | — | permis, assurance décennale, renouvellement d'agrément, CNSS / CNAMGS |

Une échéance dépassée et non soldée remonte au jour courant avec la mention **« En retard »**.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| À faire : aujourd'hui / 7 jours / 30 jours, par pilier, « Mes événements », « À anticiper » | `/agenda` | `agenda.voir` |
| Calendrier du mois (couleur par pilier) | `/agenda/calendrier?mois=AAAA-MM` | `agenda.voir` |
| Planning GANTT de tous les chantiers actifs (chantiers, ou chantiers et tâches) | `/agenda/planning` | `agenda.voir` |
| Nouvel événement / fiche d'un événement | `/agenda/evenements/…` | `agenda.saisir` (consultation : `agenda.voir`) |

**Événement saisi** : titre, pilier, type (rendez-vous, réunion, échéance, rappel, tâche), début / fin ou journée
entière, répétition (semaine, mois, trimestre, année, avec date de fin), **alerte** (de « au moment » à « 1 mois avant » ; à partir
d'un jour, l'événement apparaît aussi dans « À anticiper »), lieu, client et chantier liés, personnes concernées (aucune = tout le monde).
Chaque occurrence peut être marquée **« Fait »** (et remise à faire).

## Agenda collaboratif (1.2)
- Filtre **Toute l'équipe / Mes rendez-vous / Agenda de…** ; un événement sans participant concerne toute l'équipe.
- **Alertes** : la cloche en haut de l'écran (actualisée chaque minute) liste les événements dont l'alerte est passée,
  jusqu'à une heure après leur début, pour chaque personne concernée.
- **Fiches tiers** : section « Rendez-vous » et bouton « Planifier un rendez-vous » (client, type et retour pré-remplis).
- **Conflits** : la fiche d'un événement signale les rendez-vous qui se chevauchent pour les mêmes personnes (60 jours).
- **Téléphone / Outlook** : `/api/modules/agenda/evenements/:id/ics` et `/api/modules/agenda/mes-rendez-vous.ics`
  (6 mois, avec alertes) ; QR code d'accès sur la page Agenda et dans « Mon compte ».

## Indicateurs
- Tableau **Global** : à faire aujourd'hui, par pilier, dont en retard.
- Tableau **Administratif** : échéances administratives des 30 prochains jours.
- Tableau **Délais de réalisation** : tâches et jalons de chantier des 14 prochains jours (retards en premier).

## Données
| Table | Contenu |
|---|---|
| `agenda_evenements` | Événements saisis (pilier, type, dates, récurrence, alerte en minutes, participants, tiers et chantier liés) |
| `agenda_faits` | Occurrences marquées comme faites (une ligne par événement et par date) |

Les rappels automatiques ne sont **pas copiés** : ils sont lus à chaque affichage dans les modules sources
(services `creances`, `dettes`, `aPayer`, `echeancesTaches`, `reunionsEntre`, `planningChantiers`), ils sont donc
toujours à jour. Pour les faire disparaître, on traite la cause (encaisser, payer, terminer la tâche, cocher la relance).

## Limites connues
- Les rappels automatiques ne se « cochent » pas dans l'agenda : on les solde dans leur module.
- Pas de notification par e-mail ou SMS : les alertes s'affichent dans la cloche de l'application (et en notification
  de l'ordinateur si elle est autorisée). Sur téléphone, l'agenda s'ouvre via le Wi-Fi du bureau, et les rendez-vous
  s'ajoutent à l'agenda du téléphone par fichier .ics (pas de synchronisation automatique sans hébergement en ligne).
