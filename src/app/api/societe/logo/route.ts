// Sert le logo de la société (public : il s'affiche aussi sur la page de connexion).
import { db } from "@sdek/noyau/db";

export async function GET() {
  const s = await db.societe.findUnique({ where: { id: 1 }, select: { logo: true, logoType: true } });
  if (!s?.logo || !s.logoType) return new Response("Aucun logo", { status: 404 });
  return new Response(new Uint8Array(s.logo), {
    headers: {
      "Content-Type": s.logoType,
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
