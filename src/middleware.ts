import { NextResponse, type NextRequest } from "next/server";
import { NOM_COOKIE_SESSION, verifierSession } from "@sdek/noyau/auth/session";

// Première barrière : toute page hors /connexion exige une session valide.
// Les droits fins (permissions) sont vérifiés dans chaque page / action.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifierSession(req.cookies.get(NOM_COOKIE_SESSION)?.value);

  // Pages publiques : déconnexion et logo (affiché aussi sur la page de connexion)
  if (pathname.startsWith("/deconnexion") || pathname === "/api/societe/logo") return NextResponse.next();

  if (pathname.startsWith("/connexion")) {
    if (session) return NextResponse.redirect(new URL("/", req.url));
    return NextResponse.next();
  }

  if (!session) {
    const url = new URL("/connexion", req.url);
    if (pathname !== "/") url.searchParams.set("suite", pathname);
    return NextResponse.redirect(url);
  }

  // Mot de passe provisoire : changement obligatoire avant toute autre page.
  if (session.doitChangerMotDePasse && !pathname.startsWith("/mon-compte")) {
    return NextResponse.redirect(new URL("/mon-compte?premiere=1", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp)$).*)"],
};
