// =============================================================================
// ROUTEUR DES MODULES
// Toute adresse /<idModule>/… est servie ici : on retrouve le module installé,
// la route correspondante, on vérifie le droit, puis on affiche sa page.
// Les pages de la plateforme (/parametres, /utilisateurs…) sont prioritaires.
// =============================================================================
import { notFound } from "next/navigation";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { trouverRoute } from "@sdek/noyau/modules";
import { moduleInstalle } from "@/modules/registry";

type Props = {
  params: Promise<{ module: string; chemin?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PageModule({ params, searchParams }: Props) {
  const { module: idModule, chemin = [] } = await params;
  const mod = moduleInstalle(idModule);
  if (!mod) notFound();

  const trouve = trouverRoute(mod.routes, chemin.map(decodeURIComponent));
  if (!trouve) notFound();

  const session = await exigerPermission(trouve.route.permission);
  const brut = await searchParams;
  const query: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(brut)) query[k] = Array.isArray(v) ? v[0] : v;

  const { Page } = trouve.route;
  return <Page params={trouve.params} searchParams={query} session={session} />;
}

export async function generateMetadata({ params }: Props) {
  const { module: idModule, chemin = [] } = await params;
  const mod = moduleInstalle(idModule);
  const trouve = mod ? trouverRoute(mod.routes, chemin) : null;
  return { title: `${trouve?.route.titre ?? mod?.nom ?? "Page introuvable"} — SDE Koncept` };
}
