import "server-only";
// Lecture des rôles enregistrés en base.
import { db } from "./db";

export type RoleResume = { code: string; libelle: string; description: string | null; systeme: boolean; deBase: boolean; actif: boolean };

const choix = { code: true, libelle: true, description: true, systeme: true, deBase: true, actif: true } as const;

/** Tous les rôles, dans l'ordre d'affichage. */
export function listerRoles(options: { actifsSeulement?: boolean } = {}): Promise<RoleResume[]> {
  return db.role.findMany({
    where: options.actifsSeulement ? { actif: true } : {},
    orderBy: [{ ordre: "asc" }, { libelle: "asc" }],
    select: choix,
  });
}

/** Rôles dont les droits se règlent dans « Droits par rôle » (tous sauf ADMIN et DG). */
export function rolesParametrables(): Promise<RoleResume[]> {
  return db.role.findMany({ where: { systeme: false, actif: true }, orderBy: [{ ordre: "asc" }, { libelle: "asc" }], select: choix });
}
