// =============================================================================
// CONTRAT D'UN MODULE
// Chaque module (dépôt GitHub séparé) exporte :
//   - `manifeste.ts` : données pures (id, nom, permissions, menu) — lu par les
//     scripts de la plateforme sans charger l'interface ;
//   - `index.ts`     : le manifeste + ses routes (pages React serveur).
// La plateforme monte les pages d'un module sous /<id>/… (ex. /tiers/clients/42)
// et ses routes API sous /api/modules/<id>/… (ex. export de fichiers).
// =============================================================================
import type { ReactNode } from "react";
import type { Permission, RoleCode } from "./auth/permissions";
import type { SessionUtilisateur } from "./auth/current-user";
import type { Periode } from "./periodes";
import type { IdTableauDeBord } from "./tableaux-de-bord";

export type DeclarationPermission = {
  code: Permission; // "<idModule>.<action>"
  libelle: string;
  /** Rôles qui reçoivent ce droit à l'installation (l'admin a toujours tout). */
  rolesParDefaut: RoleCode[];
};

export type EntreeMenu = {
  libelle: string;
  href: string; // chemin absolu, ex. "/tiers/clients"
  permission: Permission;
};

export type ManifesteModule = {
  id: string; // minuscules, sert de préfixe d'URL et de permissions
  numero: number;
  nom: string;
  description: string;
  version: string;
  /** Identifiants des modules requis (ex. ventes → ["tiers", "produits"]). */
  dependances?: string[];
  permissions: DeclarationPermission[];
  menu: EntreeMenu[];
  /** Compteurs de numérotation utilisés par le module (créés à l'installation s'ils n'existent pas). */
  sequences?: DeclarationSequence[];
  /**
   * Noms lisibles des éléments tracés dans le journal d'activité, et lien vers
   * leur page (":id" remplacé par l'identifiant). Ex. { TiersFiche: { libelle: "Fiche tiers", lien: "/tiers/fiches/:id" } }
   */
  entites?: Record<string, { libelle: string; lien?: string }>;
};

export type DeclarationSequence = {
  typeDocument: string; // ex. "PRESTATAIRE"
  libelle: string;
  prefixe: string;
  format?: string; // défaut "{PREFIXE}-{AAAA}-{NUM}"
  longueurNumero?: number; // défaut 4
  remiseAZeroAnnuelle?: boolean; // défaut true
};

export type PropsPageModule = {
  params: Record<string, string>;
  searchParams: Record<string, string | undefined>;
  session: SessionUtilisateur;
  /**
   * Sections apportées par d'autres modules à une fiche de ce module
   * (ex. documents de vente sur la fiche client). Renvoie null s'il n'y en a pas.
   */
  sections?: (cible: string, id: string) => ReactNode;
};

/**
 * Section qu'un module ajoute sur la fiche d'un autre module (sans dépendance inverse).
 * Ex. Ventes ajoute « Documents de vente » sur la fiche client du module Tiers (cible "tiers.fiche").
 */
export type SectionFiche = {
  id: string;
  cible: string;
  titre: string;
  permission: Permission;
  ordre?: number;
  Composant: (props: { id: string; session: SessionUtilisateur }) => ReactNode | Promise<ReactNode>;
};

export type RouteModule = {
  /** Chemin relatif au module : "" (accueil), "clients", "clients/:id"… */
  chemin: string;
  permission: Permission;
  titre?: string;
  Page: (props: PropsPageModule) => ReactNode | Promise<ReactNode>;
};

/**
 * Point d'accès "fichier" ou données (ex. export Excel/CSV), servi sous
 * /api/modules/<idModule>/<chemin>. Renvoie une Response (fichier, JSON…).
 */
export type RouteApi = {
  chemin: string;
  permission: Permission;
  GET: (ctx: { params: Record<string, string>; searchParams: URLSearchParams; session: SessionUtilisateur }) => Response | Promise<Response>;
};

/**
 * Indicateur fourni par un module à un tableau de bord de la plateforme.
 * Il reçoit la période choisie (jour, semaine, mois…) et la session.
 */
export type Indicateur = {
  /** Identifiant unique dans le module. */
  id: string;
  /** Tableau de bord visé ; "accueil" = tableau de bord de la page d'accueil (grille bento). */
  tableau: IdTableauDeBord | "accueil";
  titre: string;
  /** Droit nécessaire en plus de l'accès au tableau (ex. "tiers.voir"). */
  permission: Permission;
  /** Largeur sur la grille : 1 (tiers), 2 (deux tiers) ou 3 (pleine largeur). */
  largeur?: 1 | 2 | 3;
  /** Ordre d'affichage dans le tableau (petit = en haut). */
  ordre?: number;
  /** Grille bento (accueil) : nombre de colonnes sur 12 occupées sur grand écran. */
  colonnes?: 3 | 4 | 5 | 6 | 7 | 8 | 9 | 12;
  /** Le composant dessine lui-même sa carte (tuile KPI, carte sombre…) : pas de cadre ajouté. */
  nu?: boolean;
  Composant: (props: { periode: Periode; session: SessionUtilisateur }) => ReactNode | Promise<ReactNode>;
};

/** Alerte personnelle affichée dans la cloche de l'en-tête (et en notification sur l'ordinateur). */
export type Notification = {
  /** Identifiant stable (une même alerte n'est notifiée qu'une fois) */
  cle: string;
  titre: string;
  detail?: string;
  /** Moment de l'événement concerné */
  quand: string;
  lien: string;
};

export type ModuleDef = ManifesteModule & {
  routes: RouteModule[];
  api?: RouteApi[];
  indicateurs?: Indicateur[];
  sections?: SectionFiche[];
  /** Alertes de l'utilisateur connecté (rendez-vous qui approchent…). */
  notifications?: (session: SessionUtilisateur) => Promise<Notification[]>;
};

/**
 * Trouve la route correspondant aux segments d'URL.
 * Les segments ":nom" capturent une valeur ; les segments fixes sont prioritaires.
 */
export function trouverRoute<R extends { chemin: string }>(
  routes: R[],
  segments: string[],
): { route: R; params: Record<string, string> } | null {
  const candidates = routes
    .map((route) => ({ route, motif: route.chemin.split("/").filter(Boolean) }))
    .filter(({ motif }) => motif.length === segments.length)
    // Les routes avec le moins de segments variables passent en premier.
    .sort((a, b) => a.motif.filter((s) => s.startsWith(":")).length - b.motif.filter((s) => s.startsWith(":")).length);

  for (const { route, motif } of candidates) {
    const params: Record<string, string> = {};
    const ok = motif.every((m, i) => {
      if (m.startsWith(":")) {
        params[m.slice(1)] = segments[i];
        return true;
      }
      return m === segments[i];
    });
    if (ok) return { route, params };
  }
  return null;
}

/** Contrôles de cohérence d'un manifeste ; renvoie la liste des problèmes. */
export function verifierManifeste(m: ManifesteModule, routesReservees: string[] = []): string[] {
  const erreurs: string[] = [];
  if (!/^[a-z][a-z0-9-]*$/.test(m.id)) erreurs.push(`id « ${m.id} » invalide (minuscules, chiffres, tirets).`);
  if (routesReservees.includes(m.id)) erreurs.push(`id « ${m.id} » réservé par la plateforme.`);
  for (const p of m.permissions) {
    if (!p.code.startsWith(`${m.id.replace(/-/g, "_")}.`)) erreurs.push(`permission « ${p.code} » doit commencer par « ${m.id.replace(/-/g, "_")}. ».`);
  }
  const codes = new Set(m.permissions.map((p) => p.code));
  for (const e of m.menu) {
    if (!codes.has(e.permission)) erreurs.push(`menu « ${e.libelle} » : permission « ${e.permission} » non déclarée.`);
    if (!e.href.startsWith(`/${m.id}`)) erreurs.push(`menu « ${e.libelle} » : le lien doit commencer par /${m.id}.`);
  }
  return erreurs;
}
