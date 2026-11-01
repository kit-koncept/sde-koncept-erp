import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { NOM_COOKIE_SESSION, verifierSession, type Session } from "./session";
import { aLaPermission, type Permission } from "./permissions";

export async function sessionCourante(): Promise<Session | null> {
  const jar = await cookies();
  return verifierSession(jar.get(NOM_COOKIE_SESSION)?.value);
}

/**
 * Exige un utilisateur connecté ET toujours actif en base.
 * Le rôle et le nom sont relus en base : un changement de rôle ou une
 * désactivation s'applique immédiatement, sans attendre l'expiration du cookie.
 */
export async function exigerSession(): Promise<Session> {
  const session = await sessionCourante();
  if (!session) redirect("/connexion");

  const u = await db.utilisateur.findUnique({
    where: { id: session.userId },
    select: { nom: true, role: true, actif: true, doitChangerMotDePasse: true },
  });
  if (!u || !u.actif) redirect("/deconnexion?motif=compte-inactif");

  return { userId: session.userId, nom: u.nom, role: u.role, doitChangerMotDePasse: u.doitChangerMotDePasse };
}

/** Exige une permission. À appeler dans chaque page ET chaque action serveur protégée. */
export async function exigerPermission(permission: Permission): Promise<Session> {
  const session = await exigerSession();
  if (!aLaPermission(session.role, permission)) redirect("/?erreur=acces-refuse");
  return session;
}
