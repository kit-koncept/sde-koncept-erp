import { NextResponse, type NextRequest } from "next/server";
import { NOM_COOKIE_SESSION } from "@sdek/noyau/auth/session";

// Supprime le cookie de session puis renvoie vers la page de connexion.
// Utilisé quand un compte est désactivé pendant qu'il est connecté.
export function GET(req: NextRequest) {
  const motif = req.nextUrl.searchParams.get("motif");
  const url = new URL("/connexion", req.url);
  if (motif === "compte-inactif") url.searchParams.set("erreur", "compte-inactif");
  const res = NextResponse.redirect(url);
  res.cookies.delete(NOM_COOKIE_SESSION);
  return res;
}
