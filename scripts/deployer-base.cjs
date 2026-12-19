#!/usr/bin/env node
// Met la base de production à jour avant une mise en ligne (appelé par .github/workflows/mise-en-ligne.yml).
//   node scripts/deployer-base.cjs .vercel/.env.production.local
// 1. migrations Prisma · 2. données de départ (sans écraser l'existant) · 3. droits des modules ·
// 4. sécurisation Supabase (droits publics retirés, RLS activée).
// Aucune valeur secrète n'est affichée.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- script Node autonome (CommonJS)
const { execSync } = require("node:child_process");
const fichier = process.argv[2];
if (fichier) process.loadEnvFile(fichier);
for (const cle of ["DATABASE_URL", "DIRECT_URL", "AUTH_SECRET"]) {
  if (!process.env[cle]) {
    console.error(`Variable ${cle} absente : ajoutez-la dans Vercel → Settings → Environment Variables (Production).`);
    process.exit(1);
  }
}
const etape = (titre, commande) => {
  console.log(`\n▶ ${titre}`);
  try {
    execSync(commande, { stdio: "inherit", env: process.env });
  } catch {
    // Pas de détail de la commande : elle pourrait contenir une adresse de base avec mot de passe.
    console.error(`✖ Échec : ${titre}`);
    process.exit(1);
  }
};
etape("Migrations de la base", "npx prisma migrate deploy");
etape("Données de départ (taxes, numérotation, rôles…)", "npm run -s db:seed");
etape("Droits des modules", "npm run -s modules:droits");
etape("Sécurisation Supabase", "npx prisma db execute --file scripts/securiser-supabase.sql --schema prisma/schema");
console.log("\n✔ Base de production à jour.");
