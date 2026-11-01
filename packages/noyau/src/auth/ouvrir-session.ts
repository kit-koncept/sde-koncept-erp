import "server-only";
import { cookies } from "next/headers";
import { DUREE_SESSION_SECONDES, NOM_COOKIE_SESSION, signerSession } from "./session";

/** Crée (ou renouvelle) le cookie de session d'un utilisateur. */
export async function ouvrirSession(u: {
  id: string;
  nom: string;
  role: string;
  doitChangerMotDePasse: boolean;
}): Promise<void> {
  const jeton = await signerSession({
    userId: u.id,
    nom: u.nom,
    role: u.role,
    doitChangerMotDePasse: u.doitChangerMotDePasse,
  });
  const jar = await cookies();
  jar.set(NOM_COOKIE_SESSION, jeton, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DUREE_SESSION_SECONDES,
  });
}

export async function fermerSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(NOM_COOKIE_SESSION);
}
