"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { PERMISSIONS_RESERVEES } from "@sdek/noyau/auth/permissions";
import { rolesParametrables } from "@sdek/noyau/roles";
import { journaliser } from "@sdek/noyau/audit";

/** Les cases cochées arrivent sous la forme "ROLE|code.permission". */
export async function enregistrerDroits(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");

  const codes = new Set(
    (await db.permission.findMany({ select: { code: true } })).map((p) => p.code).filter((c) => !PERMISSIONS_RESERVEES.includes(c)),
  );
  const roles = (await rolesParametrables()).map((r) => r.code);

  const voulus = formData
    .getAll("droit")
    .map(String)
    .map((v) => v.split("|"))
    .filter(([role, code]) => roles.includes(role) && codes.has(code))
    .map(([role, code]) => ({ role, permissionCode: code }));

  const roleParam = { in: roles };
  const avant = await db.droitRole.findMany({ where: { role: roleParam } });

  await db.$transaction([
    db.droitRole.deleteMany({ where: { role: roleParam } }),
    db.droitRole.createMany({ data: voulus }),
  ]);

  const cle = (d: { role: string; permissionCode: string }) => `${d.role}|${d.permissionCode}`;
  const setAvant = new Set(avant.map(cle));
  const setApres = new Set(voulus.map(cle));
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "DroitRole",
    details: {
      ajoutes: [...setApres].filter((x) => !setAvant.has(x)),
      retires: [...setAvant].filter((x) => !setApres.has(x)),
    },
  });

  revalidatePath("/parametres/droits");
  redirect("/parametres/droits?ok=enregistre");
}
