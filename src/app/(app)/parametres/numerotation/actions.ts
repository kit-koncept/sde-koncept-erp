"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { journaliser } from "@sdek/noyau/audit";

const schema = z.object({
  id: z.coerce.number().int(),
  prefixe: z.string().trim().regex(/^[A-Z0-9-]{1,10}$/i),
  format: z.string().trim().min(1).max(60).refine((f) => f.includes("{NUM}"), "Le format doit contenir {NUM}"),
  longueurNumero: z.coerce.number().int().min(1).max(10),
  prochainNumero: z.coerce.number().int().min(1),
  remiseAZeroAnnuelle: z.boolean(),
});

export async function modifierSequence(formData: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const res = schema.safeParse({
    id: formData.get("id"),
    prefixe: String(formData.get("prefixe") ?? "").toUpperCase(),
    format: formData.get("format"),
    longueurNumero: formData.get("longueurNumero"),
    prochainNumero: formData.get("prochainNumero"),
    remiseAZeroAnnuelle: formData.get("remiseAZeroAnnuelle") === "on",
  });
  if (!res.success) redirect("/parametres/numerotation?erreur=invalide");

  const { id, ...data } = res.data;
  const avant = await db.sequenceDocument.findUnique({ where: { id } });
  await db.sequenceDocument.update({ where: { id }, data });
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "SequenceDocument",
    entiteId: id,
    details: { avant, apres: data },
  });
  revalidatePath("/parametres/numerotation");
  redirect("/parametres/numerotation?ok=enregistre");
}
