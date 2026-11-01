# Module __NUMERO__ — __NOM__

__DESCRIPTION__

Module de la plateforme [SDE Koncept](https://github.com/kit-koncept/sde-koncept-erp).
Il se monte dans le dossier `modules/__ID__/` de la plateforme.

## Travailler sur ce module

```bash
git clone --recurse-submodules https://github.com/kit-koncept/sde-koncept-erp
cd sde-koncept-erp/modules/__ID__
git checkout main && git checkout -b ma-branche   # on travaille DANS le dépôt du module
cd ../..
npm install && npm run modules:sync && npm run db:migrate && npm run modules:droits
npm run dev                                       # http://localhost:3000/__ID__
```

Les commits et Pull Requests faits dans `modules/__ID__/` vont dans **ce** dépôt.

## Contenu

| Fichier | Rôle |
|---|---|
| `manifeste.ts` | Identité, version, permissions, menu |
| `index.ts` | Routes (pages) du module |
| `pages/` | Pages React (composants serveur) |
| `prisma/*.prisma` | Modèles de données du module |
| `CHANGELOG.md` | Historique des versions |
