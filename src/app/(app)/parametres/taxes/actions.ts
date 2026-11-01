"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { journaliser } from "@sdek/noyau/audit";

const schema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_]{2,20}$/),
  libelle: z.string().trim().min(1).max(100),
  taux: z.coerce.number().min(0).max(100),
  assiette: z.enum(["FOURNITURES", "PRESTATIONS", "TOUT"]),
  sens: z.enum(["AJOUTEE", "RETENUE"]),
  ordre: z.coerce.number().int().min(0).max(999),
  actif: z.boolean(),
});

function lire(formData: FormData) {
  return schema.safeParse({
    code: String(formData.get("code") ?? ""),
    libelle: String(formData.get("libelle") ?? ""),
    // Accepte la virgule française : "9,5" → 9.5
    taux: String(formData.get("taux") ?? "").replace(",", "."),
    assiette: formData.get("assiette"),
    sens: formData.get("sens"),
    ordre: formData.get("ordre") || 0,
    actif: formData.get("actif") === "on",
  });
}

export async function creerTaxe(formData: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const res = lire(formData);
  if (!res.success) redirect("/parametres/taxes?erreur=invalide");

  const existe = await db.taxe.findUnique({ where: { code: res.data.code } });
  if (existe) redirect("/parametres/taxes?erreur=code-existe");

  const taxe = await db.taxe.create({ data: res.data });
  await journaliser({ utilisateurId: session.userId, action: "CREATION", entite: "Taxe", entiteId: taxe.id, details: { ...res.data } });
  revalidatePath("/parametres/taxes");
  redirect("/parametres/taxes?ok=cree");
}

export async function modifierTaxe(formData: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const id = Number(formData.get("id"));
  const res = lire(formData);
  if (!Number.isInteger(id) || !res.success) redirect("/parametres/taxes?erreur=invalide");

  const doublon = await db.taxe.findFirst({ where: { code: res.data.code, NOT: { id } } });
  if (doublon) redirect("/parametres/taxes?erreur=code-existe");

  const avant = await db.taxe.findUnique({ where: { id } });
  await db.taxe.update({ where: { id }, data: res.data });
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "Taxe",
    entiteId: id,
    details: { avant: avant ? { ...avant, taux: Number(avant.taux) } : null, apres: res.data },
  });
  revalidatePath("/parametres/taxes");
  redirect("/parametres/taxes?ok=enregistre");
}
