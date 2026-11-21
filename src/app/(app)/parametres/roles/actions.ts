"use server";
// Création et gestion des rôles (réservé à l'administrateur et à la DG).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { PERMISSIONS_RESERVEES, codeRole } from "@sdek/noyau/auth/permissions";
import { journaliser } from "@sdek/noyau/audit";

const RETOUR = "/parametres/roles";
const texte = (max: number) => z.string().trim().max(max).transform((v) => (v === "" ? null : v));
const schema = z.object({
  libelle: z.string().trim().min(2).max(60),
  description: texte(300),
  ordre: z.coerce.number().int().min(0).max(9999),
});

export async function creerRole(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const res = schema.safeParse({ libelle: formData.get("libelle"), description: String(formData.get("description") ?? ""), ordre: formData.get("ordre") || 500 });
  if (!res.success) redirect(`${RETOUR}?erreur=invalide`);

  let code = codeRole(res.data.libelle);
  if (!code) redirect(`${RETOUR}?erreur=invalide`);
  if (await db.role.findFirst({ where: { libelle: { equals: res.data.libelle, mode: "insensitive" } } })) redirect(`${RETOUR}?erreur=role-existe`);
  for (let i = 2; await db.role.findUnique({ where: { code } }); i++) code = `${codeRole(res.data.libelle).slice(0, 36)}_${i}`;

  // Option : partir des droits d'un rôle existant
  const modele = String(formData.get("modele") ?? "");
  const droitsModele = modele
    ? (await db.droitRole.findMany({ where: { role: modele }, select: { permissionCode: true } })).filter((d) => !PERMISSIONS_RESERVEES.includes(d.permissionCode))
    : [];

  await db.role.create({
    data: { code, ...res.data, droitsInitialises: true, droits: { create: droitsModele.map((d) => ({ permissionCode: d.permissionCode })) } },
  });
  await journaliser({
    utilisateurId: session.userId,
    action: "CREATION",
    entite: "Role",
    entiteId: code,
    details: { libelle: res.data.libelle, droitsCopiesDe: modele || null, nombreDeDroits: droitsModele.length },
  });
  revalidatePath(RETOUR);
  redirect(`/parametres/droits?ok=role-cree`);
}

export async function modifierRoleDefinition(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const code = String(formData.get("code") ?? "");
  const role = await db.role.findUnique({ where: { code }, include: { _count: { select: { utilisateurs: { where: { actif: true } } } } } });
  if (!role) redirect(`${RETOUR}?erreur=introuvable`);
  if (role.systeme) redirect(`${RETOUR}?erreur=role-systeme`);

  const res = schema.safeParse({ libelle: formData.get("libelle"), description: String(formData.get("description") ?? ""), ordre: formData.get("ordre") || 500 });
  if (!res.success) redirect(`${RETOUR}?erreur=invalide`);
  const doublon = await db.role.findFirst({ where: { libelle: { equals: res.data.libelle, mode: "insensitive" }, NOT: { code } } });
  if (doublon) redirect(`${RETOUR}?erreur=role-existe`);
  const actif = formData.get("actif") === "on";
  if (!actif && role._count.utilisateurs > 0) redirect(`${RETOUR}?erreur=role-utilise`);

  await db.role.update({ where: { code }, data: { ...res.data, actif } });
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "Role",
    entiteId: code,
    details: { avant: { libelle: role.libelle, description: role.description, ordre: role.ordre, actif: role.actif }, apres: { ...res.data, actif } },
  });
  revalidatePath(RETOUR);
  redirect(`${RETOUR}?ok=enregistre`);
}

export async function supprimerRole(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const code = String(formData.get("code") ?? "");
  const role = await db.role.findUnique({ where: { code }, include: { _count: { select: { utilisateurs: true } } } });
  if (!role) redirect(`${RETOUR}?erreur=introuvable`);
  if (role.deBase || role.systeme) redirect(`${RETOUR}?erreur=role-de-base`);
  if (role._count.utilisateurs > 0) redirect(`${RETOUR}?erreur=role-utilise`);

  await db.role.delete({ where: { code } });
  await journaliser({ utilisateurId: session.userId, action: "SUPPRESSION", entite: "Role", entiteId: code, details: { libelle: role.libelle } });
  revalidatePath(RETOUR);
  redirect(`${RETOUR}?ok=role-supprime`);
}
