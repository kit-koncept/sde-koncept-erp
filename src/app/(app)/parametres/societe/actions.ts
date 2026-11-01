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
  logoUrl: optionnel,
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
