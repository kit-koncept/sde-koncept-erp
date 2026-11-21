"use server";
// Droits individuels : exceptions accordées ou retirées à un utilisateur, en plus de son rôle.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { PERMISSIONS_RESERVEES } from "@sdek/noyau/auth/permissions";
import { journaliser } from "@sdek/noyau/audit";

export async function enregistrerDroitsUtilisateur(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const id = String(formData.get("utilisateurId") ?? "");
  const u = await db.utilisateur.findUnique({ where: { id }, select: { id: true, nom: true } });
  if (!u) redirect("/utilisateurs?erreur=introuvable");

  const codes = (await db.permission.findMany({ select: { code: true } })).map((p) => p.code).filter((c) => !PERMISSIONS_RESERVEES.includes(c));
  const voulues = codes.flatMap((code) => {
    const v = formData.get(`exception:${code}`);
    return v === "accorde" || v === "retire" ? [{ utilisateurId: id, permissionCode: code, accorde: v === "accorde" }] : [];
  });

  const avant = await db.droitUtilisateur.findMany({ where: { utilisateurId: id } });
  await db.$transaction([db.droitUtilisateur.deleteMany({ where: { utilisateurId: id } }), db.droitUtilisateur.createMany({ data: voulues })]);

  const decrire = (l: { permissionCode: string; accorde: boolean }[]) => l.map((d) => `${d.accorde ? "+" : "−"} ${d.permissionCode}`).sort();
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "DroitUtilisateur",
    entiteId: id,
    details: { utilisateur: u.nom, exceptions: { avant: decrire(avant).join(", ") || null, apres: decrire(voulues).join(", ") || null } },
  });
  revalidatePath(`/utilisateurs/${id}/droits`);
  redirect(`/utilisateurs/${id}/droits?ok=droits-utilisateur`);
}
