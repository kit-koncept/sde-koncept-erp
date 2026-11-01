// Routes API des modules : /api/modules/<idModule>/<chemin> (ex. exports de fichiers).
import { NextResponse, type NextRequest } from "next/server";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { trouverRoute } from "@sdek/noyau/modules";
import { moduleInstalle } from "@/modules/registry";

export async function GET(req: NextRequest, { params }: { params: Promise<{ module: string; chemin: string[] }> }) {
  const { module: idModule, chemin } = await params;
  const mod = moduleInstalle(idModule);
  const trouve = mod?.api ? trouverRoute(mod.api, chemin.map(decodeURIComponent)) : null;
  if (!trouve) return NextResponse.json({ erreur: "Introuvable" }, { status: 404 });

  const session = await exigerPermission(trouve.route.permission);
  return trouve.route.GET({ params: trouve.params, searchParams: req.nextUrl.searchParams, session });
}
