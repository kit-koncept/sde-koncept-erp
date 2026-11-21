import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Les modules (dossier modules/, sous-modules Git) et le noyau sont livrés en
// TypeScript : Next.js doit les compiler comme du code de l'application.
function paquetsModules(): string[] {
  const dossier = path.join(process.cwd(), "modules");
  if (!fs.existsSync(dossier)) return [];
  return fs
    .readdirSync(dossier)
    .map((d) => path.join(dossier, d, "package.json"))
    .filter((f) => fs.existsSync(f))
    .map((f) => JSON.parse(fs.readFileSync(f, "utf8")).name as string);
}

const nextConfig: NextConfig = {
  transpilePackages: ["@sdek/noyau", ...paquetsModules()],
  // bcryptjs et Prisma tournent uniquement côté serveur (Node.js).
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  // Envoi de fichiers (logo, plus tard photos et documents)
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
};

export default nextConfig;
