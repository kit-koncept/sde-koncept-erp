// Crée un nouveau module à partir de modele-module/.
//   npm run module:nouveau -- <id> <numero> "<Nom>" "<Description>" [dossier]
// Par défaut le module est créé dans ../sde-module-<id> (à pousser ensuite
// dans son propre dépôt GitHub, puis à ajouter comme sous-module).
import fs from "node:fs";
import path from "node:path";

const [id, numero, nom, description, cibleArg] = process.argv.slice(2);
if (!id || !numero || !nom) {
  console.error('Usage : npm run module:nouveau -- <id> <numero> "<Nom>" "<Description>" [dossier]');
  process.exit(1);
}
if (!/^[a-z][a-z0-9-]*$/.test(id)) {
  console.error("L'id doit être en minuscules (lettres, chiffres, tirets).");
  process.exit(1);
}

const RACINE = path.resolve(__dirname, "..");
const MODELE = path.join(RACINE, "modele-module");
const cible = path.resolve(cibleArg ?? path.join(RACINE, "..", `sde-module-${id}`));
if (fs.existsSync(cible) && fs.readdirSync(cible).some((f) => f !== ".git")) {
  console.error(`Le dossier ${cible} existe déjà et n'est pas vide.`);
  process.exit(1);
}

const remplacements: Record<string, string> = {
  __ID__: id,
  __PERM__: id.replace(/-/g, "_"),
  __CLASSE__: id.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase()),
  __NUMERO__: String(Number(numero)),
  __NOM__: nom,
  __DESCRIPTION__: description ?? "",
};
const remplacer = (s: string) => Object.entries(remplacements).reduce((acc, [k, v]) => acc.replaceAll(k, v), s);

function copier(source: string, destination: string) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entree of fs.readdirSync(source, { withFileTypes: true })) {
    const src = path.join(source, entree.name);
    const dst = path.join(destination, remplacer(entree.name));
    if (entree.isDirectory()) copier(src, dst);
    else fs.writeFileSync(dst, remplacer(fs.readFileSync(src, "utf8")));
  }
}

copier(MODELE, cible);
console.log(`✔ Module « ${nom} » créé dans ${cible}`);
