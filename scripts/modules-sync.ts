// =============================================================================
// Synchronise la plateforme avec les modules présents dans modules/ :
//   1. vérifie chaque manifeste (id, permissions, menu, dépendances) ;
//   2. copie les fragments Prisma des modules dans prisma/schema/modules/ ;
//   3. génère src/modules/installes.generated.ts et manifestes.generated.ts.
//
//   npm run modules:sync              → applique
//   npm run modules:sync -- --verifier → échoue si quelque chose n'est pas à jour (CI)
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { verifierManifeste, type ManifesteModule } from "../packages/noyau/src/modules";
import { CATALOGUE } from "../src/modules/catalogue";
import { ROUTES_RESERVEES } from "../src/modules/socle";

const RACINE = path.resolve(__dirname, "..");
const DOSSIER_MODULES = path.join(RACINE, "modules");
const DOSSIER_SCHEMA_MODULES = path.join(RACINE, "prisma", "schema", "modules");
const FICHIER_INSTALLES = path.join(RACINE, "src", "modules", "installes.generated.ts");
const FICHIER_MANIFESTES = path.join(RACINE, "src", "modules", "manifestes.generated.ts");
const VERIFIER = process.argv.includes("--verifier");

type ModuleTrouve = { dossier: string; paquet: string; manifeste: ManifesteModule };

const ENTETE = "// FICHIER GÉNÉRÉ par `npm run modules:sync` — ne pas modifier à la main.\n";

async function decouvrir(): Promise<ModuleTrouve[]> {
  if (!fs.existsSync(DOSSIER_MODULES)) return [];
  const trouves: ModuleTrouve[] = [];
  for (const d of fs.readdirSync(DOSSIER_MODULES, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith(".")) continue;
    const dossier = path.join(DOSSIER_MODULES, d.name);
    const pkgPath = path.join(dossier, "package.json");
    const manPath = path.join(dossier, "manifeste.ts");
    if (!fs.existsSync(pkgPath) || !fs.existsSync(manPath)) {
      // Sous-module pas encore récupéré (git submodule update --init) ou dossier étranger.
      console.warn(`⚠ modules/${d.name} ignoré : package.json ou manifeste.ts absent.`);
      continue;
    }
    const paquet = JSON.parse(fs.readFileSync(pkgPath, "utf8")).name as string;
    const mod = await import(pathToFileURL(manPath).href);
    const manifeste: ManifesteModule | undefined = mod.manifeste ?? mod.default?.manifeste;
    if (!manifeste) throw new Error(`modules/${d.name}/manifeste.ts doit exporter « manifeste ».`);
    trouves.push({ dossier, paquet, manifeste });
  }
  return trouves.sort((a, b) => a.manifeste.numero - b.manifeste.numero);
}

function controler(modules: ModuleTrouve[]): void {
  const erreurs: string[] = [];
  const ids = new Set<string>();
  for (const { manifeste: m, paquet } of modules) {
    if (ids.has(m.id)) erreurs.push(`id « ${m.id} » utilisé par deux modules.`);
    ids.add(m.id);
    if (paquet !== `@sdek/module-${m.id}`) erreurs.push(`${m.id} : le paquet doit s'appeler @sdek/module-${m.id} (trouvé ${paquet}).`);
    for (const e of verifierManifeste(m, ROUTES_RESERVEES)) erreurs.push(`${m.id} : ${e}`);
    const prevu = CATALOGUE.find((c) => c.id === m.id);
    if (prevu && prevu.numero !== m.numero) erreurs.push(`${m.id} : numéro ${m.numero} ≠ catalogue (${prevu.numero}).`);
  }
  for (const { manifeste: m } of modules) {
    for (const dep of m.dependances ?? []) {
      if (!ids.has(dep)) erreurs.push(`${m.id} a besoin du module « ${dep} », qui n'est pas installé.`);
    }
  }
  if (erreurs.length) {
    console.error("✖ Modules incohérents :\n  - " + erreurs.join("\n  - "));
    process.exit(1);
  }
}

/** Contenu attendu de prisma/schema/modules/ : { cheminRelatif: contenu }. */
function fragmentsPrisma(modules: ModuleTrouve[]): Record<string, string> {
  const res: Record<string, string> = {};
  for (const { dossier, manifeste } of modules) {
    const dPrisma = path.join(dossier, "prisma");
    if (!fs.existsSync(dPrisma)) continue;
    for (const f of fs.readdirSync(dPrisma).filter((x) => x.endsWith(".prisma")).sort()) {
      const contenu = fs.readFileSync(path.join(dPrisma, f), "utf8");
      res[path.join(manifeste.id, f)] =
        `// COPIE de modules/${path.basename(dossier)}/prisma/${f} — générée par \`npm run modules:sync\`.\n` +
        `// Modifier le fichier d'origine dans le dépôt du module, pas celui-ci.\n\n` +
        contenu;
    }
  }
  return res;
}

function lireFragmentsActuels(): Record<string, string> {
  const res: Record<string, string> = {};
  if (!fs.existsSync(DOSSIER_SCHEMA_MODULES)) return res;
  for (const id of fs.readdirSync(DOSSIER_SCHEMA_MODULES)) {
    const d = path.join(DOSSIER_SCHEMA_MODULES, id);
    if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) res[path.join(id, f)] = fs.readFileSync(path.join(d, f), "utf8");
  }
  return res;
}

function genererInstalles(modules: ModuleTrouve[]): string {
  const imports = modules.map((m, i) => `import module${i} from "${m.paquet}";`).join("\n");
  const liste = modules.map((_, i) => `module${i}`).join(", ");
  return `${ENTETE}import type { ModuleDef } from "@sdek/noyau/modules";\n${imports}${imports ? "\n" : ""}\nexport const MODULES_INSTALLES: ModuleDef[] = [${liste}];\n`;
}

function genererManifestes(modules: ModuleTrouve[]): string {
  const imports = modules.map((m, i) => `import { manifeste as manifeste${i} } from "${m.paquet}/manifeste";`).join("\n");
  const liste = modules.map((_, i) => `manifeste${i}`).join(", ");
  return `${ENTETE}import type { ManifesteModule } from "@sdek/noyau/modules";\n${imports}${imports ? "\n" : ""}\nexport const MANIFESTES_INSTALLES: ManifesteModule[] = [${liste}];\n`;
}

async function main() {
  const modules = await decouvrir();
  controler(modules);

  const attendusPrisma = fragmentsPrisma(modules);
  const attendus: Record<string, string> = {
    [FICHIER_INSTALLES]: genererInstalles(modules),
    [FICHIER_MANIFESTES]: genererManifestes(modules),
  };

  if (VERIFIER) {
    const ecarts: string[] = [];
    for (const [f, c] of Object.entries(attendus)) {
      if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== c) ecarts.push(path.relative(RACINE, f));
    }
    const trie = (o: Record<string, string>) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
    if (trie(lireFragmentsActuels()) !== trie(attendusPrisma)) ecarts.push("prisma/schema/modules/");
    if (ecarts.length) {
      console.error(`✖ Pas à jour : ${ecarts.join(", ")}. Lancer « npm run modules:sync » puis committer.`);
      process.exit(1);
    }
    console.log(`✔ Modules à jour (${modules.length} installé(s)).`);
    return;
  }

  fs.rmSync(DOSSIER_SCHEMA_MODULES, { recursive: true, force: true });
  for (const [rel, contenu] of Object.entries(attendusPrisma)) {
    const cible = path.join(DOSSIER_SCHEMA_MODULES, rel);
    fs.mkdirSync(path.dirname(cible), { recursive: true });
    fs.writeFileSync(cible, contenu);
  }
  for (const [f, c] of Object.entries(attendus)) fs.writeFileSync(f, c);

  console.log(
    modules.length
      ? `✔ ${modules.length} module(s) : ${modules.map((m) => `${m.manifeste.id}@${m.manifeste.version}`).join(", ")}`
      : "✔ Aucun module installé (socle seul).",
  );
  console.log("→ Étapes suivantes : npm install · npm run db:migrate · npm run modules:droits");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
