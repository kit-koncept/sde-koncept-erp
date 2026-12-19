import "server-only";
import { cookies, headers } from "next/headers";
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
  // Cookie « sécurisé » quand la page est servie en https (hébergement en ligne). Sur le réseau du bureau
  // (http://192.168.x.x:3000, téléphones en Wi-Fi), il doit rester utilisable en http.
  const h = await headers();
  const https = (h.get("x-forwarded-proto") ?? "").split(",")[0].trim() === "https" || (h.get("origin") ?? "").startsWith("https://");
  jar.set(NOM_COOKIE_SESSION, jeton, {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: DUREE_SESSION_SECONDES,
  });
}

export async function fermerSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(NOM_COOKIE_SESSION);
}
