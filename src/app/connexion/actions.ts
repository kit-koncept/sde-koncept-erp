"use server";

import { redirect } from "next/navigation";
import { db } from "@sdek/noyau/db";
import { verifierMotDePasse } from "@sdek/noyau/auth/password";
import { fermerSession, ouvrirSession } from "@sdek/noyau/auth/ouvrir-session";
import { journaliser } from "@sdek/noyau/audit";

function cheminSuiteSur(suite: unknown): string {
  // N'accepte que des chemins internes pour éviter les redirections externes.
  if (typeof suite === "string" && suite.startsWith("/") && !suite.startsWith("//")) return suite;
  return "/";
}

export async function seConnecter(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const motDePasse = String(formData.get("motDePasse") ?? "");
  const suite = cheminSuiteSur(formData.get("suite"));

  const utilisateur = email ? await db.utilisateur.findUnique({ where: { email } }) : null;
  const valide = utilisateur ? await verifierMotDePasse(motDePasse, utilisateur.motDePasseHash) : false;

  if (!utilisateur || !valide) {
    await journaliser({ action: "ECHEC_CONNEXION", entite: "Utilisateur", details: { email } });
    redirect("/connexion?erreur=identifiants");
  }
  if (!utilisateur.actif) redirect("/connexion?erreur=compte-inactif");

  await ouvrirSession(utilisateur);
  await db.utilisateur.update({ where: { id: utilisateur.id }, data: { derniereConnexion: new Date() } });
  await journaliser({ utilisateurId: utilisateur.id, action: "CONNEXION", entite: "Utilisateur", entiteId: utilisateur.id });

  redirect(utilisateur.doitChangerMotDePasse ? "/mon-compte?premiere=1" : suite);
}

export async function seDeconnecter() {
  await fermerSession();
  redirect("/connexion");
}
