# Architecture modulaire

## Principe

```
kit-koncept/sde-koncept-erp            ← PLATEFORME HÔTE (ce dépôt)
├── packages/noyau/                    ← @sdek/noyau : boîte à outils commune
├── src/                               ← socle (module 0) + routeur des modules
├── prisma/schema/
│   ├── socle.prisma                   ← tables du socle
│   ├── modules/<id>/*.prisma          ← COPIES des schémas des modules (générées)
│   └── migrations/                    ← migrations de toute la base
├── modules/                           ← un SOUS-MODULE GIT par module
│   ├── tiers/     → kit-koncept/sde-module-tiers
│   ├── produits/  → kit-koncept/kit-koncept, branche module/produits
│   ├── …          → kit-koncept/kit-koncept, branche module/<id>
│   └── agenda/    → kit-koncept/kit-koncept, branche module/agenda
└── modele-module/                     ← squelette pour créer un nouveau module
```

- **Chaque module a son propre historique** : Tiers dans le dépôt `sde-module-tiers`, les modules 2 à 10
  dans le dépôt `kit-koncept/kit-koncept`, **une branche `module/<id>` par module** (Pull Requests vers
  cette branche, versions et CHANGELOG propres).
- **La plateforme épingle une version précise** de chaque module (le commit du
  sous-module). Un travail en cours dans un module ne casse jamais la plateforme.
- **Brancher un module = l'ajouter dans `modules/`** + `npm run modules:sync`.
  Menu, tableau de bord, droits et pages apparaissent automatiquement.

## Ce qu'un module contient

| Fichier | Rôle |
|---|---|
| `package.json` | Nom `@sdek/module-<id>`, version |
| `manifeste.ts` | Données pures : id, numéro, nom, version, dépendances, **permissions** (avec rôles par défaut), **menu**, **séquences** de numérotation, noms des **entités** du journal |
| `index.ts` | Manifeste + **routes** : `{ chemin: "clients/:id", permission, Page }` et, au besoin, **routes API** (`api`) pour les fichiers (export Excel…) |
| `pages/`, `actions.ts`… | Pages (composants serveur React) et actions serveur |
| `prisma/*.prisma` | Modèles de données du module |
| `CHANGELOG.md` | Historique des versions |

Un module n'importe **que** depuis `@sdek/noyau/*` :

| Import | Contenu |
|---|---|
| `@sdek/noyau/db` | Client Prisma |
| `@sdek/noyau/auth/current-user` | `exigerPermission`, `exigerSession` |
| `@sdek/noyau/auth/permissions` | `peut(session, code)`, rôles |
| `@sdek/noyau/audit` | `journaliser` |
| `@sdek/noyau/taxes` | `calculerTotaux` |
| `@sdek/noyau/numerotation` | `prochainNumeroDocument` |
| `@sdek/noyau/money` | `formatFCFA`, `arrondiFCFA` |
| `@sdek/noyau/ui` | Composants d'interface |
| `@sdek/noyau/modules` | Types `ManifesteModule`, `ModuleDef`, `PropsPageModule`, `Indicateur` |
| `@sdek/noyau/pagination` | `paginer`, `lienPage` (10 lignes par page) |
| `@sdek/noyau/roles` | `listerRoles`, `rolesParametrables` |
| `@sdek/noyau/documents` | Lignes de documents : `calculerDocument`, `lireLignes`, `lireMontant`, `MODES_REGLEMENT`, `statutPaiement` |
| `@sdek/noyau/referentiels` | `taxesActives`, `comptesTresorerie`, `societe`, `nomsUtilisateurs`, `utilisateursActifs` |
| `@sdek/noyau/dates` | Dates à l'heure du Gabon : `date`, `dateSaisie`, `valeurDate`, `joursEntre`… |
| `@sdek/noyau/fichiers` | `lireFichier`, `reponseFichier` (pièces jointes ≤ 4 Mo stockées en base : limite des envois en ligne) |
| `@sdek/noyau/ui/editeur-lignes` | Éditeur de lignes (client) avec totaux et taxes en direct |
| `@sdek/noyau/ui/document` | Mise en page imprimable : `EnTeteDocument`, `TableauLignes`, `BlocTotaux`, `PiedDocument`, `montantEnLettres` |
| `@sdek/noyau/ui/bouton-imprimer` | Bouton « Imprimer / PDF » |
| `@sdek/noyau/periodes` | Périodes jour → année, `lirePeriode`, `dansPeriode`, `decalerPeriode` |
| `@sdek/noyau/ui/bento` | Tableaux de bord « bento » : `CarteBento`, `TuileKpi` (chiffre clé, variation, mini-courbe), `ListeBarres`, `Variation` |
| `@sdek/noyau/ui/graphiques` | Graphiques Recharts (client) : `GraphiqueAires`, `GraphiqueBarres`, `Anneau`, `MiniCourbe`, `Legende` |
| `@sdek/noyau/ui/shadcn/*` | Composants shadcn/ui : `button`, `card`, `badge`, `progress`, `dropdown-menu`, `utils` (`cn`) |
| `@sdek/noyau/ui/icones` | Icônes de l'interface (`Icone`, `NomIcone`) |
| `@sdek/noyau/email` | `envoyerEmail({ a, cc, objet, texte, repondreA })` via la boîte configurée dans Paramètres → Messagerie (mot de passe chiffré en base), `messagerieConfiguree`, `emailValide` |
| `@sdek/noyau/ui/reduction-photos` | Réduction automatique des photos avant envoi (montée une fois dans la coque, rien à faire dans les modules) |
| `@sdek/noyau/ui/acces-telephone` | Encart QR code pour ouvrir une page sur un téléphone du même Wi-Fi |

### Sections de fiche et notifications
- `sections` (dans `index.ts`) : un module ajoute un bloc sur la fiche d'un autre module (`cible: "tiers.fiche"`),
  sans dépendance de données (ex. « Rendez-vous » de l'Agenda, « Documents de vente » des Ventes).
- `notifications: (session) => Promise<Notification[]>` : alertes de l'utilisateur (`{ cle, titre, detail, quand, lien }`),
  rassemblées par `/api/notifications` et affichées dans la **cloche** en haut de l'écran (actualisée chaque minute,
  notification de l'ordinateur si l'utilisateur l'autorise).

### Tableau de bord d'accueil (grille bento)
Un module ajoute un widget à la page d'accueil en déclarant un indicateur avec `tableau: "accueil"`,
`colonnes` (largeur sur 12 : 3 = tuile de chiffre clé, 4, 8…) et `nu: true` quand le composant dessine
lui-même sa carte (`TuileKpi`, `CarteBento`). Chaque widget est filtré par sa `permission` : chacun ne voit
que ce qui le concerne. La période (semaine, mois, trimestre, année) est choisie en haut de l'accueil.

### Menu
Le menu est construit par la plateforme (`src/modules/navigation.ts`) : un seul menu à gauche, où chaque module
(sous son nom court, champ `menu` du catalogue) est rangé sous le titre de son **espace** (Pilotage, Commercial, Achats & logistique, Finance, Chantiers, Administration) et reçoit une icône,
définis dans `src/modules/catalogue.ts`. **Un seul endroit par niveau** : le rail montre les espaces, le panneau
les modules de l'espace, et les pages du module (`menu` du manifeste) sont les **onglets en haut de page**, qui
conservent la période choisie. Un module ne doit donc pas dessiner ses propres onglets vers ses pages de menu.
Le `menu` d'un manifeste ne contient **que des pages à consulter** : les actions (« Nouveau… », « Nouvelle… »)
sont des boutons dans les pages, jamais des onglets.
| `@sdek/noyau/tableaux-de-bord` | Liste des 6 tableaux de bord |
| `@sdek/noyau/ui/periode` | `SelecteurPeriode`, `Chiffre`, `Barres` |

## Comment la plateforme monte un module

1. `npm run modules:sync` lit `modules/*/manifeste.ts`, vérifie la cohérence
   (id, préfixe des permissions, menu, dépendances), copie les `prisma/*.prisma`
   dans `prisma/schema/modules/<id>/` et génère `src/modules/installes.generated.ts`.
2. L'adresse `/<id>/<chemin>` est servie par `src/app/(app)/[module]/[[...chemin]]/page.tsx`,
   qui retrouve la route, **vérifie la permission**, puis affiche la page.
3. Les routes API d'un module sont servies sous `/api/modules/<id>/<chemin>` (même contrôle de droit).
4. Les **indicateurs** d'un module (`indicateurs` dans `index.ts`) s'affichent dans le tableau de bord choisi (`global`, `commercial`, `financier`, `administratif`, `technique`, `delais`) ; chacun reçoit la période choisie.
5. `npm run modules:droits` enregistre les permissions en base et les attribue aux
   rôles par défaut. Ensuite l'administrateur ajuste dans **Administration → Droits par rôle**.

## Règles de données entre modules

Prisma exige qu'une relation soit déclarée des deux côtés. Pour que les dépôts
restent indépendants :

- **Pas de relation Prisma vers un modèle d'un autre module ou du socle.** On stocke
  l'identifiant (`clientId String`, `creeParId String`) et on vérifie l'existence
  dans le code (ou on ajoute la contrainte SQL dans la migration de la plateforme).
- Tables préfixées par le module : `tiers_clients`, `ventes_devis`…
- Un module peut **lire** les tables du socle (ex. liste des utilisateurs) via `@sdek/noyau/db`, sans jamais y écrire.
- Un module qui en utilise un autre le déclare dans `dependances` : la plateforme
  refuse de se construire si la dépendance n'est pas installée.
- Un module peut **lire** les tables d'un module dont il dépend. Pour **écrire** chez lui
  (ex. Ventes qui crée une sortie de stock), il passe par les fonctions que ce module
  exporte dans `services.ts` (`import { … } from "@sdek/module-stock/services"`) :
  chaque module reste seul responsable de ses règles.

## Cycle de vie

| Action | Où | Commandes |
|---|---|---|
| Créer un module | plateforme | `npm run module:nouveau -- <id> <n°> "<Nom>" "<Description>"` puis pousser vers le nouveau dépôt |
| Installer un module | plateforme | `git submodule add -b module/<id> https://github.com/kit-koncept/kit-koncept modules/<id>` · `npm install` · `npm run modules:sync` · `npm run db:migrate -- --name module_<id>` · `npm run modules:droits` |
| Travailler sur un module | dépôt du module (dans `modules/<id>/`) | branche, commits, PR **dans le dépôt du module** |
| Livrer une nouvelle version | plateforme | `cd modules/<id> && git pull` · `cd ../.. && npm run modules:sync` · migration si besoin · PR sur la plateforme |
| Retirer un module | plateforme | `git submodule deinit modules/<id>` · `git rm modules/<id>` · `npm run modules:sync` · migration |

## Validation

Un module est **validé** quand :
1. sa PR est fusionnée dans son dépôt, avec la `version` à jour dans `manifeste.ts` et `package.json` (un tag `vX.Y.Z` peut être créé depuis GitHub → Releases) ;
2. la PR de la plateforme qui épingle cette version est fusionnée ;
3. la ligne correspondante de `SUIVI.md` est passée à ✅.

## Accès GitHub nécessaires

Les dépôts étant privés, GitHub Actions a besoin d'un jeton pour lire les modules :
- dans la plateforme : secret `MODULES_TOKEN` ;
- dans chaque module : secret `PLATEFORME_TOKEN`.
Un seul jeton « fine-grained » en **lecture seule** (Contents: Read) sur tous les
dépôts `kit-koncept/sde-*` suffit pour les deux.
