// Jeton de session signé (JWT HS256) stocké dans un cookie httpOnly.
// Fichier compatible "edge" (utilisé aussi par le middleware) : pas de Prisma ici.
import { SignJWT, jwtVerify } from "jose";

export const NOM_COOKIE_SESSION = "sdek_session";
export const DUREE_SESSION_SECONDES = 60 * 60 * 10; // 10 heures

export type Session = {
  userId: string;
  nom: string;
  role: string;
  doitChangerMotDePasse: boolean;
};

function cle(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET manquant ou trop court (32 caractères minimum).");
  }
  return new TextEncoder().encode(secret);
}

export async function signerSession(session: Session): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DUREE_SESSION_SECONDES}s`)
    .sign(cle());
}

export async function verifierSession(jeton: string | undefined): Promise<Session | null> {
  if (!jeton) return null;
  try {
    const { payload } = await jwtVerify(jeton, cle(), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string" || typeof payload.role !== "string") return null;
    return {
      userId: payload.userId,
      nom: String(payload.nom ?? ""),
      role: payload.role,
      doitChangerMotDePasse: Boolean(payload.doitChangerMotDePasse),
    };
  } catch {
    return null;
  }
}
