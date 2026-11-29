import "server-only";
// Référentiels communs lus en base : taxes actives, comptes de trésorerie, société.
import { db } from "./db";
import type { TaxeParam } from "./taxes";

/** Taxes actives, au format attendu par calculerTotaux / calculerDocument. */
export async function taxesActives(): Promise<TaxeParam[]> {
  const taxes = await db.taxe.findMany({ where: { actif: true }, orderBy: { ordre: "asc" } });
  return taxes.map((t) => ({
    code: t.code,
    libelle: t.libelle,
    taux: Number(t.taux),
    assiette: t.assiette,
    sens: t.sens,
    ordre: t.ordre,
    actif: t.actif,
  }));
}

/** Comptes de trésorerie (banques, caisses, mobile money) proposés dans les règlements. */
export function comptesTresorerie(actifsSeulement = true) {
  return db.compteTresorerie.findMany({
    where: actifsSeulement ? { actif: true } : {},
    orderBy: [{ ordre: "asc" }, { libelle: "asc" }],
  });
}

/** Informations de la société pour les en-têtes de documents. */
export function societe() {
  return db.societe.findUnique({
    where: { id: 1 },
    select: {
      raisonSociale: true,
      formeJuridique: true,
      nif: true,
      rccm: true,
      adresse: true,
      boitePostale: true,
      ville: true,
      pays: true,
      telephone: true,
      email: true,
      siteWeb: true,
      logoType: true,
      logoModifieLe: true,
      banque: true,
      coordonneesBancaires: true,
      associes: true,
      mentionsPiedDePage: true,
    },
  });
}

/** Noms des utilisateurs à partir de leurs identifiants. */
export async function nomsUtilisateurs(ids: (string | null | undefined)[]): Promise<Map<string, string>> {
  const uniques = [...new Set(ids.filter((x): x is string => !!x))];
  if (!uniques.length) return new Map();
  const us = await db.utilisateur.findMany({ where: { id: { in: uniques } }, select: { id: true, nom: true } });
  return new Map(us.map((u) => [u.id, u.nom]));
}

/** Utilisateurs actifs (pour les listes « responsable », « commercial »…). */
export function utilisateursActifs(roles?: string[]) {
  return db.utilisateur.findMany({
    where: { actif: true, ...(roles ? { role: { in: roles } } : {}) },
    select: { id: true, nom: true, role: true },
    orderBy: { nom: "asc" },
  });
}
