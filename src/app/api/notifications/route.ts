// Alertes de l'utilisateur connecté (cloche de l'en-tête), interrogées toutes les minutes par la page.
import { NextResponse } from "next/server";
import { exigerSession, sessionCourante } from "@sdek/noyau/auth/current-user";
import { notificationsPour } from "@/modules/registry";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await sessionCourante())) return NextResponse.json({ notifications: [] }, { status: 401 });
  const session = await exigerSession();
  return NextResponse.json({ notifications: await notificationsPour(session) });
}
