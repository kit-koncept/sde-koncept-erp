# Module 1 — Tiers

Dépôt : [kit-koncept/sde-module-tiers](https://github.com/kit-koncept/sde-module-tiers) ·
monté dans `modules/tiers` · version **1.2.0**

## Rôle
Base de tous les partenaires de SDE Koncept : **prospects**, **clients**,
**fournisseurs** et **prestataires** (sous-traitants, artisans), avec leurs contacts, leurs sites et l'historique des échanges.
Les modules Ventes et Achats s'appuieront sur ces fiches.

## Pages
| Page | Adresse | Droit |
|---|---|---|
| Vue d'ensemble | `/tiers` | `tiers.voir` |
| Prospects / Clients / Fournisseurs / Prestataires | `/tiers/prospects`, `/tiers/clients`, `/tiers/fournisseurs`, `/tiers/prestataires` | `tiers.voir` |
| Métiers | `/tiers/metiers` | `tiers.voir` (modifier : `tiers.fournisseurs`) |
| Nouvelle fiche | `/tiers/nouveau?nature=PROSPECT\|CLIENT\|FOURNISSEUR` | `tiers.gerer` ou `tiers.fournisseurs` |
| Fiche | `/tiers/fiches/<id>` | `tiers.voir` (modifier : selon la nature) |
| Modifier | `/tiers/fiches/<id>/modifier` | `tiers.gerer` ou `tiers.fournisseurs` |
| Export Excel | `/api/modules/tiers/export/<liste>` | `tiers.exporter` |

## Droits par défaut
| Droit | Direction | Commercial | Comptabilité | Technique | Consultation |
|---|:-:|:-:|:-:|:-:|:-:|
| `tiers.voir` — consulter | ✔ | ✔ | ✔ | ✔ | ✔ |
| `tiers.gerer` — prospects et clients | ✔ | ✔ | | | |
| `tiers.fournisseurs` — fournisseurs | ✔ | | ✔ | | |
| `tiers.exporter` — export Excel | ✔ | | ✔ | | |

L'administrateur a tous les droits ; tout est ajustable dans *Administration → Droits par rôle*.

## Données
| Table | Contenu |
|---|---|
| `tiers_fiches` | Une fiche par tiers (nature, numéro, identité, coordonnées, prospection, conditions, commercial) |
| `tiers_contacts` | Personnes de contact (un principal) |
| `tiers_sites` | Sites / adresses (siège, chantiers, dépôts) avec GPS |
| `tiers_echanges` | Historique : appels, emails, RDV, visites, notes ; relances datées |

Les utilisateurs (commercial, auteur) sont référencés par identifiant, sans lien
Prisma vers le socle (règle d'indépendance des modules).

## Règles de gestion
- **Numérotation** : `PRO-00001`, `CLI-00001`, `FOU-00001` (réglable dans *Numérotation*), attribuée dans la transaction de création.
- **Conversion prospect → client** : la même fiche change de nature, reçoit un numéro client ;
  l'ancien numéro est conservé (`ex-PRO-…`), une note est ajoutée à l'historique, tous les contacts,
  sites et échanges sont gardés.
- **Statut prospect** : « Nouveau » à la création ; passe automatiquement à « Contacté » au premier échange (hors note interne).
- **Doublons** : signalés sur la fiche quand une autre fiche a le même nom normalisé
  (« Ets Ndong & Fils SARL » = « ETS NDONG ET FILS »), le même NIF ou le même email.
- **Relances** : un échange peut porter une date de relance ; la vue d'ensemble liste
  les relances en retard (rouge) et des 7 prochains jours.
- **Heure** : les dates saisies sont interprétées à l'heure du Gabon (UTC+1).
- **Archivage** plutôt que suppression : une fiche archivée sort des listes mais reste consultable.
- **Journal** : création, modification (champs avant / après), conversion, archivage, contacts,
  sites, échanges, exports.

## Indicateurs pour les tableaux de bord (1.1)
| Tableau | Indicateur | Contenu |
|---|---|---|
| Commercial | Activité commerciale | Nouveaux prospects, prospects devenus clients, nouveaux clients, échanges ; comparaison avec la période précédente |
| Commercial | Prospects par statut | Situation actuelle des prospects actifs |
| Commercial | Relances | En retard, sous 7 jours, relances faites / prévues sur la période |
| Commercial | Échanges par type | Appels, emails, rendez-vous, visites… sur la période |
| Commercial | Activité par commercial | Nouveaux prospects, échanges, conversions par personne |
| Global | Portefeuille | Clients, prospects, fournisseurs actifs et créés sur la période |
| Global | Activité commerciale | Idem tableau Commercial |

## Prestataires, métiers, téléphones (1.2)
- **Prestataire** : numéro `PRE-00001`, même fiche que le fournisseur, avec **type de structure**
  (entreprise individuelle, sous-traitant indépendant, TPE < 10, PME 10–249, grande entreprise ≥ 250) et **effectif**.
- **Métiers** (tables `tiers_metiers`, `tiers_fiches_metiers`) : 17 métiers de départ (maçonnerie, VRD, charpente,
  couverture, menuiseries alu / bois, électricité, plomberie, carrelage, revêtement de sol, plâtrerie peinture,
  staff, façades, serrurerie-métallerie-ferronnerie, climatisation, énergie solaire, éclairage), liste modifiable ;
  plusieurs métiers par fiche ; filtre dans les listes ; page *Métiers* avec le nombre de fournisseurs / prestataires.
- **Téléphones** (table `tiers_telephones`) : numéro principal + numéros supplémentaires (fixe, mobile, WhatsApp, fax).
- **Liens** : email → messagerie, site web → navigateur, WhatsApp → wa.me.
- **« Enregistrer et créer un autre »** et bouton **« Nouveau … »** sur chaque fiche.
- Listes : 10 lignes par page.

## Changement de catégorie et e-mails (1.4)
- **Fournisseur ↔ prestataire** : bouton sur la fiche, ou cases à cocher dans la liste puis « Passer la sélection en
  prestataires / fournisseurs ». Nouveau numéro (`prochainNumeroDocument`), échange « Note » ajouté à l'historique,
  contacts, documents et rendez-vous conservés (ils pointent sur l'identifiant de la fiche).
- **Écrire un e-mail** (`/tiers/fiches/:id/email`, droit `tiers.voir`) : destinataires parmi l'adresse de la fiche et celles
  des contacts, autres adresses, copie, objet, message signé ; « répondre à » = l'utilisateur ; copie à soi en option.
  L'envoi crée un échange de type « Email » dans l'historique. Nécessite une boîte configurée (Paramètres → Messagerie).
