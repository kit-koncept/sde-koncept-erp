// Enregistre en base les permissions déclarées par les manifestes.
// - Nouvelle permission → créée et attribuée à ses rôles par défaut.
// - Permission existante → libellé mis à jour, attributions laissées telles quelles
//   (l'administrateur a pu les modifier).
// - Permission qui n'est plus déclarée par aucun module → supprimée.
import type { PrismaClient, Role } from "@prisma/client";
import type { ManifesteModule } from "../packages/noyau/src/modules";

export async function synchroniserDroits(db: PrismaClient, manifestes: ManifesteModule[]) {
  const declarees = manifestes.flatMap((m) => m.permissions.map((p) => ({ ...p, module: m.id })));
  const existantes = new Set((await db.permission.findMany({ select: { code: true } })).map((p) => p.code));
  let creees = 0;

  for (const p of declarees) {
    if (existantes.has(p.code)) {
      await db.permission.update({ where: { code: p.code }, data: { libelle: p.libelle, module: p.module } });
    } else {
      await db.permission.create({
        data: {
          code: p.code,
          libelle: p.libelle,
          module: p.module,
          droits: { create: p.rolesParDefaut.filter((r) => r !== "ADMIN").map((role) => ({ role: role as Role })) },
        },
      });
      creees++;
    }
  }

  const codes = declarees.map((p) => p.code);
  const { count: supprimees } = await db.permission.deleteMany({ where: { code: { notIn: codes } } });
  console.log(`Droits : ${declarees.length} permission(s), ${creees} nouvelle(s), ${supprimees} supprimée(s).`);
}
