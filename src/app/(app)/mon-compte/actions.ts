"use server";

import { redirect } from "next/navigation";
import { db } from "@sdek/noyau/db";
import { exigerSession } from "@sdek/noyau/auth/current-user";
import { hacherMotDePasse, motDePasseValide, verifierMotDePasse } from "@sdek/noyau/auth/password";
import { ouvrirSession } from "@sdek/noyau/auth/ouvrir-session";
import { journaliser } from "@sdek/noyau/audit";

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
