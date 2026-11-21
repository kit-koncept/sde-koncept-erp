"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { journaliser } from "@sdek/noyau/audit";

const optionnel = z
  .string()
  .trim()
  .max(500)
  .transform((v) => (v === "" ? null : v));

const schema = z.object({
  raisonSociale: z.string().trim().min(1).max(200),
  formeJuridique: optionnel,
  nif: optionnel,
  rccm: optionnel,
  adresse: optionnel,
  boitePostale: optionnel,
  ville: optionnel,
  pays: z.string().trim().min(1).max(100),
  telephone: optionnel,
  email: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || z.string().email().safeParse(v).success),
  siteWeb: optionnel,
  banque: optionnel,
  coordonneesBancaires: optionnel,
  associes: z.string().trim().max(2000).transform((v) => (v === "" ? null : v)),
  mentionsPiedDePage: z.string().trim().max(2000).transform((v) => (v === "" ? null : v)),
});

export async function enregistrerSociete(formData: FormData) {
  const session = await exigerPermission("parametres.gerer");

  const brut = Object.fromEntries(Object.keys(schema.shape).map((k) => [k, String(formData.get(k) ?? "")]));
  const res = schema.safeParse(brut);
  if (!res.success) redirect("/parametres/societe?erreur=invalide");

  await db.societe.upsert({ where: { id: 1 }, update: res.data, create: { id: 1, ...res.data } });
  await journaliser({ utilisateurId: session.userId, action: "MODIFICATION", entite: "Societe", entiteId: 1 });

  revalidatePath("/parametres/societe");
  redirect("/parametres/societe?ok=enregistre");
}

const TYPES_LOGO = ["image/png", "image/jpeg", "image/webp"];
const TAILLE_MAX_LOGO = 1024 * 1024; // 1 Mo

export async function enregistrerLogo(formData: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const fichier = formData.get("logo");
  if (!(fichier instanceof File) || fichier.size === 0) redirect("/parametres/societe?erreur=logo-absent");
  if (!TYPES_LOGO.includes(fichier.type)) redirect("/parametres/societe?erreur=logo-format");
  if (fichier.size > TAILLE_MAX_LOGO) redirect("/parametres/societe?erreur=logo-taille");

  const octets = Buffer.from(await fichier.arrayBuffer());
  await db.societe.update({ where: { id: 1 }, data: { logo: octets, logoType: fichier.type, logoModifieLe: new Date() } });
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "Societe",
    entiteId: 1,
    details: { logo: `${fichier.name} (${Math.round(fichier.size / 1024)} Ko)` },
  });
  revalidatePath("/", "layout");
  redirect("/parametres/societe?ok=logo-enregistre");
}

export async function supprimerLogo() {
  const session = await exigerPermission("parametres.gerer");
  await db.societe.update({ where: { id: 1 }, data: { logo: null, logoType: null, logoModifieLe: new Date() } });
  await journaliser({ utilisateurId: session.userId, action: "SUPPRESSION", entite: "Societe", entiteId: 1, details: { logo: "supprimé" } });
  revalidatePath("/", "layout");
  redirect("/parametres/societe?ok=logo-supprime");
}
