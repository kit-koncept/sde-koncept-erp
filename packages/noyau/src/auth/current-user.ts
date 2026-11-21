import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "../db";
import { NOM_COOKIE_SESSION, verifierSession, type Session } from "./session";
import { droitsEffectifs, peut, type Permission } from "./permissions";

/** Session enrichie : rôle, nom et droits relus en base à chaque requête. */
export type SessionUtilisateur = Session & { droits: ReadonlySet<string>; roleLibelle: string };

export async function sessionCourante(): Promise<Session | null> {
  const jar = await cookies();
  return verifierSession(jar.get(NOM_COOKIE_SESSION)?.value);
}

/**
 * Exige un utilisateur connecté ET toujours actif en base.
 * Un changement de rôle, de droits ou une désactivation s'applique
 * immédiatement, sans attendre l'expiration du cookie.
 */
export async function exigerSession(): Promise<SessionUtilisateur> {
  const session = await sessionCourante();
  if (!session) redirect("/connexion");

  const u = await db.utilisateur.findUnique({
    where: { id: session.userId },
    select: {
      nom: true,
      role: true,
      actif: true,
      doitChangerMotDePasse: true,
      roleDef: { select: { libelle: true, actif: true, droits: { select: { permissionCode: true } } } },
      droitsSpecifiques: { select: { permissionCode: true, accorde: true } },
    },
  });
  if (!u || !u.actif) redirect("/deconnexion?motif=compte-inactif");

  // Un rôle désactivé ne donne plus aucun droit (les exceptions individuelles restent).
  const droitsRole = u.roleDef.actif ? u.roleDef.droits.map((d) => d.permissionCode) : [];

  return {
    userId: session.userId,
    nom: u.nom,
    role: u.role,
    roleLibelle: u.roleDef.libelle,
    doitChangerMotDePasse: u.doitChangerMotDePasse,
    droits: droitsEffectifs(droitsRole, u.droitsSpecifiques),
  };
}

/** Exige une permission. À appeler dans chaque page ET chaque action serveur protégée. */
export async function exigerPermission(permission: Permission): Promise<SessionUtilisateur> {
  const session = await exigerSession();
  if (!peut(session, permission)) redirect("/?erreur=acces-refuse");
  return session;
}
