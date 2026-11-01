"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { hacherMotDePasse, motDePasseValide } from "@sdek/noyau/auth/password";
import { ROLES } from "@sdek/noyau/auth/permissions";
import { journaliser } from "@sdek/noyau/audit";

const RETOUR = "/utilisateurs";

/** Empêche de retirer le dernier administrateur actif. */
async function resteUnAdminActif(saufId: string): Promise<boolean> {
  const n = await db.utilisateur.count({ where: { role: "ADMIN", actif: true, NOT: { id: saufId } } });
  return n > 0;
}

const schemaCreation = z.object({
  nom: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  telephone: z.string().trim().max(30).transform((v) => (v === "" ? null : v)),
  role: z.enum(ROLES),
  motDePasse: z.string(),
});

export async function creerUtilisateur(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const res = schemaCreation.safeParse({
    nom: formData.get("nom"),
    email: formData.get("email"),
    telephone: String(formData.get("telephone") ?? ""),
    role: formData.get("role"),
    motDePasse: String(formData.get("motDePasse") ?? ""),
  });
  if (!res.success) redirect(`${RETOUR}?erreur=invalide`);
  if (motDePasseValide(res.data.motDePasse)) redirect(`${RETOUR}?erreur=mot-de-passe-faible`);
  if (await db.utilisateur.findUnique({ where: { email: res.data.email } })) redirect(`${RETOUR}?erreur=email-existe`);

  const { motDePasse, ...donnees } = res.data;
  const u = await db.utilisateur.create({
    data: { ...donnees, motDePasseHash: await hacherMotDePasse(motDePasse), doitChangerMotDePasse: true },
  });
  await journaliser({ utilisateurId: session.userId, action: "CREATION", entite: "Utilisateur", entiteId: u.id, details: { email: u.email, role: u.role } });
  revalidatePath(RETOUR);
  redirect(`${RETOUR}?ok=cree`);
}

export async function modifierRole(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const id = String(formData.get("id") ?? "");
  const role = z.enum(ROLES).safeParse(formData.get("role"));
  if (!id || !role.success) redirect(`${RETOUR}?erreur=invalide`);

  const u = await db.utilisateur.findUnique({ where: { id } });
  if (!u) redirect(`${RETOUR}?erreur=invalide`);
  if (u.role === "ADMIN" && role.data !== "ADMIN" && !(await resteUnAdminActif(id))) redirect(`${RETOUR}?erreur=dernier-admin`);

  await db.utilisateur.update({ where: { id }, data: { role: role.data } });
  await journaliser({ utilisateurId: session.userId, action: "MODIFICATION", entite: "Utilisateur", entiteId: id, details: { role: { avant: u.role, apres: role.data } } });
  revalidatePath(RETOUR);
  redirect(`${RETOUR}?ok=enregistre`);
}

export async function basculerActivation(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const id = String(formData.get("id") ?? "");
  const u = await db.utilisateur.findUnique({ where: { id } });
  if (!u) redirect(`${RETOUR}?erreur=invalide`);
  if (u.actif && u.role === "ADMIN" && !(await resteUnAdminActif(id))) redirect(`${RETOUR}?erreur=dernier-admin`);

  await db.utilisateur.update({ where: { id }, data: { actif: !u.actif } });
  await journaliser({ utilisateurId: session.userId, action: u.actif ? "DESACTIVATION" : "ACTIVATION", entite: "Utilisateur", entiteId: id });
  revalidatePath(RETOUR);
  redirect(`${RETOUR}?ok=enregistre`);
}

export async function reinitialiserMotDePasse(formData: FormData) {
  const session = await exigerPermission("utilisateurs.gerer");
  const id = String(formData.get("id") ?? "");
  const motDePasse = String(formData.get("motDePasse") ?? "");
  if (!id) redirect(`${RETOUR}?erreur=invalide`);
  if (motDePasseValide(motDePasse)) redirect(`${RETOUR}?erreur=mot-de-passe-faible`);

  await db.utilisateur.update({
    where: { id },
    data: { motDePasseHash: await hacherMotDePasse(motDePasse), doitChangerMotDePasse: true },
  });
  await journaliser({ utilisateurId: session.userId, action: "CHANGEMENT_MOT_DE_PASSE", entite: "Utilisateur", entiteId: id, details: { par: "administrateur" } });
  revalidatePath(RETOUR);
  redirect(`${RETOUR}?ok=mot-de-passe-reinitialise`);
}
