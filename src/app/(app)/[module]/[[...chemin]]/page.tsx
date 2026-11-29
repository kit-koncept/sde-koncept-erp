// =============================================================================
// ROUTEUR DES MODULES
// Toute adresse /<idModule>/… est servie ici : on retrouve le module installé,
// la route correspondante, on vérifie le droit, puis on affiche sa page.
// Les pages de la plateforme (/parametres, /utilisateurs…) sont prioritaires.
// =============================================================================
import { notFound } from "next/navigation";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { trouverRoute } from "@sdek/noyau/modules";
import { peut } from "@sdek/noyau/auth/permissions";
import { Carte } from "@sdek/noyau/ui";
import { moduleInstalle, sectionsPour } from "@/modules/registry";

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
  // Sections ajoutées par les autres modules sur les fiches de celui-ci
  const sections = (cible: string, id: string) => {
    const liste = sectionsPour(cible).filter((x) => peut(session, x.permission));
    if (!liste.length) return null;
    return (
      <div className="mt-6 space-y-6">
        {liste.map(({ module, id: idSection, titre, Composant }) => (
          <Carte key={`${module}-${idSection}`} titre={titre}>
            <Composant id={id} session={session} />
          </Carte>
        ))}
      </div>
    );
  };
  return <Page params={trouve.params} searchParams={query} session={session} sections={sections} />;
}

export async function generateMetadata({ params }: Props) {
  const { module: idModule, chemin = [] } = await params;
  const mod = moduleInstalle(idModule);
  const trouve = mod ? trouverRoute(mod.routes, chemin) : null;
  return { title: `${trouve?.route.titre ?? mod?.nom ?? "Page introuvable"} — SDE Koncept` };
}
