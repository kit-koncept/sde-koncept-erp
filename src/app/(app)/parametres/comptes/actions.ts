"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { journaliser } from "@sdek/noyau/audit";
import { dateSaisieOuNull } from "@sdek/noyau/dates";
import { lireMontant } from "@sdek/noyau/documents";

const schema = z.object({
  libelle: z.string().trim().min(2).max(80),
  type: z.enum(["BANQUE", "CAISSE", "MOBILE_MONEY"]),
  banque: z.string().trim().max(100).transform((v) => v || null),
  numeroCompte: z.string().trim().max(60).transform((v) => v || null),
  soldeInitial: z.number().int(),
  dateOuverture: z.date(),
  ordre: z.coerce.number().int().min(0).max(9999),
});

function lire(f: FormData) {
  return schema.safeParse({
    libelle: String(f.get("libelle") ?? ""),
    type: f.get("type"),
    banque: String(f.get("banque") ?? ""),
    numeroCompte: String(f.get("numeroCompte") ?? ""),
    soldeInitial: lireMontant(f.get("soldeInitial")) ?? 0,
    dateOuverture: dateSaisieOuNull(f.get("dateOuverture")) ?? new Date(),
    ordre: f.get("ordre") || 100,
  });
}

const BASE = "/parametres/comptes";

export async function creerCompte(f: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const r = lire(f);
  if (!r.success) redirect(`${BASE}?erreur=invalide`);
  if (await db.compteTresorerie.findUnique({ where: { libelle: r.data.libelle } })) redirect(`${BASE}?erreur=libelle-existe`);
  const c = await db.compteTresorerie.create({ data: r.data });
  await journaliser({ utilisateurId: session.userId, action: "CREATION", entite: "CompteTresorerie", entiteId: c.id, details: { libelle: c.libelle, type: c.type, soldeInitial: r.data.soldeInitial } });
  revalidatePath(BASE);
  redirect(`${BASE}?ok=compte-cree`);
}

export async function modifierCompte(f: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const id = Number(f.get("id"));
  const r = lire(f);
  if (!Number.isInteger(id) || !r.success) redirect(`${BASE}?erreur=invalide`);
  const avant = await db.compteTresorerie.findUnique({ where: { id } });
  if (!avant) redirect(`${BASE}?erreur=introuvable`);
  if (await db.compteTresorerie.findFirst({ where: { libelle: r.data.libelle, NOT: { id } } })) redirect(`${BASE}?erreur=libelle-existe`);
  const actif = f.get("actif") === "on";
  await db.compteTresorerie.update({ where: { id }, data: { ...r.data, actif } });
  await journaliser({
    utilisateurId: session.userId,
    action: "MODIFICATION",
    entite: "CompteTresorerie",
    entiteId: id,
    details: {
      avant: { libelle: avant.libelle, type: avant.type, soldeInitial: Number(avant.soldeInitial), actif: avant.actif },
      apres: { libelle: r.data.libelle, type: r.data.type, soldeInitial: r.data.soldeInitial, actif },
    },
  });
  revalidatePath(BASE);
  redirect(`${BASE}?ok=enregistre`);
}
