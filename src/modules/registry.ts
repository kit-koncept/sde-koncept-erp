// =============================================================================
// REGISTRE DES MODULES — vue unifiée pour le menu et le tableau de bord.
//   - le socle (module 0, intégré à la plateforme) ;
//   - les modules installés dans modules/ (sous-modules Git), listés dans
//     installes.generated.ts par `npm run modules:sync` ;
//   - les modules du catalogue pas encore installés (« à venir »).
// =============================================================================
import type { EntreeMenu, Indicateur, ModuleDef, SectionFiche } from "@sdek/noyau/modules";
import type { NomIcone } from "@sdek/noyau/ui/icones";
import { CATALOGUE, type IdEspace } from "./catalogue";
import { MODULES_INSTALLES } from "./installes.generated";
import { manifesteSocle } from "./socle";

export type ModuleAffiche = {
  id: string;
  numero: number;
  nom: string;
  description: string;
  version?: string;
  statut: "actif" | "a_venir";
  menu: EntreeMenu[];
  /** Espace du menu et icône (catalogue de la plateforme). */
  espace: IdEspace | "autres";
  icone: NomIcone;
  /** Nom court affiché dans le menu */
  menu_nom: string;
};

export function moduleInstalle(id: string): ModuleDef | undefined {
  return MODULES_INSTALLES.find((m) => m.id === id);
}

export function tousLesModules(): ModuleAffiche[] {
  const actifs: ModuleAffiche[] = [manifesteSocle, ...MODULES_INSTALLES].map((m) => ({
    id: m.id,
    numero: m.numero,
    nom: m.nom,
    description: m.description,
    version: m.version,
    statut: "actif",
    menu: m.menu,
    espace: m.id === manifesteSocle.id ? "administration" : (CATALOGUE.find((c) => c.id === m.id)?.espace ?? "autres"),
    icone: m.id === manifesteSocle.id ? "administration" : (CATALOGUE.find((c) => c.id === m.id)?.icone ?? "produits"),
    menu_nom: CATALOGUE.find((c) => c.id === m.id)?.menu ?? m.nom,
  }));
  const ids = new Set(actifs.map((m) => m.id));
  const prevus: ModuleAffiche[] = CATALOGUE.filter((c) => !ids.has(c.id)).map((c) => ({ ...c, statut: "a_venir", menu: [], menu_nom: c.menu }));
  return [...actifs, ...prevus].sort((a, b) => a.numero - b.numero);
}

/** Indicateurs fournis par les modules installés pour un tableau de bord donné. */
export function indicateursDuTableau(idTableau: string): (Indicateur & { module: string })[] {
  return MODULES_INSTALLES.flatMap((m) => (m.indicateurs ?? []).filter((i) => i.tableau === idTableau).map((i) => ({ ...i, module: m.id }))).sort(
    (a, b) => (a.ordre ?? 100) - (b.ordre ?? 100),
  );
}

/** Ordre de déclaration des permissions (socle puis modules), pour un affichage logique. */
export function ordrePermissions(): Map<string, number> {
  const codes = [manifesteSocle, ...MODULES_INSTALLES].flatMap((m) => m.permissions.map((p) => p.code));
  return new Map(codes.map((c, i) => [c, i]));
}

/** Nom lisible et lien d'un élément du journal d'activité (déclarés dans les manifestes). */
export function decrireEntite(entite: string, entiteId?: string | null): { libelle: string; lien?: string } {
  for (const m of [manifesteSocle, ...MODULES_INSTALLES]) {
    const e = m.entites?.[entite];
    if (e) return { libelle: e.libelle, lien: e.lien ? e.lien.replace(":id", encodeURIComponent(entiteId ?? "")) : undefined };
  }
  return { libelle: entite };
}

/** Tous les types d'éléments connus (pour le filtre du journal). */
export function entitesConnues(): { code: string; libelle: string }[] {
  return [manifesteSocle, ...MODULES_INSTALLES].flatMap((m) => Object.entries(m.entites ?? {}).map(([code, e]) => ({ code, libelle: e.libelle })));
}

/** Sections que les modules installés apportent à une fiche (ex. "tiers.fiche"). */
export function sectionsPour(cible: string): (SectionFiche & { module: string })[] {
  return MODULES_INSTALLES.flatMap((m) => (m.sections ?? []).filter((x) => x.cible === cible).map((x) => ({ ...x, module: m.id }))).sort((a, b) => (a.ordre ?? 100) - (b.ordre ?? 100));
}

/** Alertes de l'utilisateur, toutes modules confondus (les plus proches d'abord). */
export async function notificationsPour(session: Parameters<NonNullable<ModuleDef["notifications"]>>[0]) {
  const listes = await Promise.all(
    MODULES_INSTALLES.filter((m) => m.notifications).map((m) => m.notifications!(session).catch(() => [])),
  );
  return listes.flat().sort((a, b) => a.quand.localeCompare(b.quand));
}
