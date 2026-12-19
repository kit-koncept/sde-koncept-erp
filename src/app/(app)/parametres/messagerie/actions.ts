"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@sdek/noyau/db";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { journaliser } from "@sdek/noyau/audit";
import { chiffrer, emailValide, envoyerEmail } from "@sdek/noyau/email";

const BASE = "/parametres/messagerie";

const schema = z.object({
  hote: z.string().trim().min(3).max(200),
  port: z.coerce.number().int().min(1).max(65535),
  securise: z.boolean(),
  utilisateur: z.string().trim().min(3).max(200),
  expediteurNom: z.string().trim().min(2).max(120),
  expediteurEmail: z.string().trim().refine(emailValide),
});

export async function enregistrerMessagerie(f: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const r = schema.safeParse({
    hote: String(f.get("hote") ?? ""),
    port: f.get("port"),
    securise: f.get("securise") === "ssl",
    utilisateur: String(f.get("utilisateur") ?? ""),
    expediteurNom: String(f.get("expediteurNom") ?? ""),
    expediteurEmail: String(f.get("expediteurEmail") ?? ""),
  });
  if (!r.success) redirect(`${BASE}?erreur=invalide`);
  const motDePasse = String(f.get("motDePasse") ?? "");
  const existant = await db.messagerie.findUnique({ where: { id: 1 } });
  if (!existant && !motDePasse) redirect(`${BASE}?erreur=mot-de-passe-requis`);
  const data = { ...r.data, modifieParId: session.userId, ...(motDePasse ? { motDePasseChiffre: chiffrer(motDePasse) } : {}) };
  await db.messagerie.upsert({ where: { id: 1 }, create: { id: 1, ...data, motDePasseChiffre: data.motDePasseChiffre ?? "" }, update: data });
  // Le mot de passe n'est jamais journalisé.
  await journaliser({ utilisateurId: session.userId, action: existant ? "MODIFICATION" : "CREATION", entite: "Messagerie", entiteId: 1, details: { hote: r.data.hote, port: r.data.port, utilisateur: r.data.utilisateur, motDePasseModifie: !!motDePasse } });
  revalidatePath(BASE);
  redirect(`${BASE}?ok=messagerie-enregistree`);
}

export async function testerMessagerie(f: FormData) {
  const session = await exigerPermission("parametres.gerer");
  const a = String(f.get("a") ?? "").trim();
  if (!emailValide(a)) redirect(`${BASE}?erreur=email-invalide`);
  const r = await envoyerEmail({ a: [a], objet: "Test de la messagerie — SDE Koncept", texte: `Bonjour,\n\nCe message confirme que la boîte d'envoi de l'application SDE Koncept fonctionne.\n\nEnvoyé par ${session.nom}.` });
  if (!r.ok) redirect(`${BASE}?erreur=${r.erreur}${r.detail ? `&detail=${encodeURIComponent(r.detail)}` : ""}`);
  redirect(`${BASE}?ok=test-envoye`);
}
