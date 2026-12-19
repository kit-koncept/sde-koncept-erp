# Mise en ligne : GitHub (organisation), Supabase (base), Vercel (application)

Depuis la version 1.8, l'application peut fonctionner **en ligne** : une adresse web accessible partout
(ordinateur, téléphone), une base de données unique pour tous les intervenants.

| Élément | Service | Adresse |
|---|---|---|
| Code (plateforme + modules, privés) | GitHub, organisation `prod-kitkoncept` | https://github.com/prod-kitkoncept |
| Base de données PostgreSQL (Paris) | Supabase, projet `vntgfptwetidjavqxeeg` | https://supabase.com/dashboard/project/vntgfptwetidjavqxeeg |
| Application (Paris, `cdg1`) | Vercel, équipe `k-koncept` | https://vercel.com/k-koncept |

## Comment une mise à jour arrive en ligne

1. Une PR est fusionnée dans `main` de `sde-koncept-erp`.
2. La **Vérification** (tests, typage, lint, compilation) s'exécute.
3. Si elle réussit, **Mise en ligne** (`.github/workflows/mise-en-ligne.yml`) :
   récupère les modules (dépôts privés), lit les réglages de production dans Vercel,
   met la base à jour (`scripts/deployer-base.cjs` : migrations, données de départ, droits, sécurisation),
   construit l'application et l'envoie sur Vercel.

Vercel ne sait pas récupérer seul des sous-modules privés : l'application est construite dans GitHub
puis envoyée toute prête (`vercel deploy --prebuilt`). Le lien Git automatique de Vercel est désactivé
(`vercel.json`).

## Où sont les secrets

| Secret | Où | Rôle |
|---|---|---|
| `DATABASE_URL` | Vercel (Production) | Base, adresse **Transaction pooler** (port 6543) + `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Vercel (Production) | Base, adresse **Session pooler** (port 5432) : migrations |
| `AUTH_SECRET` | Vercel (Production) | Signature des sessions et chiffrement du mot de passe de la messagerie |
| `VERCEL_TOKEN` | GitHub, secret d'organisation | Mise en ligne depuis GitHub |
| `PLATEFORME_TOKEN` | GitHub, secret d'organisation | Lecture des dépôts de modules (vérifications, mise en ligne) |

Aucun secret n'est écrit dans le code, ni envoyé par chat ou e-mail. Sur le PC, `DIRECT_URL` a la même
valeur que `DATABASE_URL` (base locale).

## Sécurité propre à Supabase

Supabase publie automatiquement les tables du schéma `public` sur internet (API « Data API », clé `anon`).
L'application n'utilise pas cette API. `scripts/securiser-supabase.sql` (rejoué à chaque mise en ligne)
retire tous les droits aux rôles publics et active la RLS sur toutes les tables. Par précaution, la Data API
est en plus désactivée dans Supabase (Project Settings → Data API).

## Limites à connaître

- **Fichiers** : 4 Mo par envoi (limite de Vercel). Les photos sont réduites automatiquement dans le navigateur.
- **Vercel Hobby** (gratuit) : réservé à un usage non commercial ; l'offre **Pro** est requise pour l'usage réel de l'entreprise.
- **Supabase gratuit** : pas de sauvegarde téléchargeable ; un projet inactif longtemps peut être mis en pause.
- **Messagerie** : après la mise en ligne, ressaisir le mot de passe de la boîte d'envoi
  (Paramètres → Messagerie) — il était chiffré avec la clé du PC.

## Copie initiale des données du PC

`windows/copier-vers-supabase.bat` (après `mettre-a-jour-sde-koncept.bat`) : vérifie que la base du PC est à jour
et que Supabase est vide, copie tout (tout ou rien), sécurise, puis compare le nombre de fiches et d'utilisateurs.
La base du PC n'est pas modifiée.
