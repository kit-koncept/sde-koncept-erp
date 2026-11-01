"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { exigerSession } from "@/lib/auth/current-user";
import { hacherMotDePasse, motDePasseValide, verifierMotDePasse } from "@/lib/auth/password";
import { ouvrirSession } from "@/lib/auth/ouvrir-session";
import { journaliser } from "@/lib/audit";

export async function changerMonMotDePasse(formData: FormData) {
  const session = await exigerSession();
  const actuel = String(formData.get("actuel") ?? "");
  const nouveau = String(formData.get("nouveau") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  const u = await db.utilisateur.findUnique({ where: { id: session.userId } });
  if (!u) redirect("/deconnexion");
  if (!(await verifierMotDePasse(actuel, u.motDePasseHash))) redirect("/mon-compte?erreur=mot-de-passe-actuel");
  if (nouveau !== confirmation) redirect("/mon-compte?erreur=mots-de-passe-differents");
  if (motDePasseValide(nouveau)) redirect("/mon-compte?erreur=mot-de-passe-faible");

  const maj = await db.utilisateur.update({
    where: { id: u.id },
    data: { motDePasseHash: await hacherMotDePasse(nouveau), doitChangerMotDePasse: false },
  });
  // Nouveau cookie : lève l'obligation de changement de mot de passe.
  await ouvrirSession(maj);
  await journaliser({ utilisateurId: u.id, action: "CHANGEMENT_MOT_DE_PASSE", entite: "Utilisateur", entiteId: u.id });
  redirect("/mon-compte?ok=mot-de-passe-change");
}
