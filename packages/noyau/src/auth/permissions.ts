// Rôles et vérification des droits.
// - Les rôles sont enregistrés en base (table `roles`) : rôles de base livrés avec
//   la plateforme + rôles créés depuis l'application (Administration → Rôles).
// - Les permissions sont déclarées par chaque module dans son manifeste.
// - Droits effectifs d'un utilisateur = droits de son rôle
//   + droits accordés individuellement − droits retirés individuellement.
// - ADMIN et DG ont toujours tous les droits.

/** Rôles livrés avec la plateforme (utilisables dans `rolesParDefaut` des manifestes). */
export const ROLES_DE_BASE = [
  "ADMIN",
  "DG",
  "DIRECTION",
  "COMMERCIAL",
  "COMPTABLE",
  "SECRETARIAT",
  "TECHNIQUE",
  "CHEF_CHANTIER",
  "LECTURE",
] as const;

/** Rôle de base. Les rôles créés depuis l'application ont un code libre (string). */
export type RoleCode = (typeof ROLES_DE_BASE)[number];

/** Rôles qui ont toujours tous les droits, sans ligne dans `droits_roles`. */
export const ROLES_TOUS_DROITS: readonly string[] = ["ADMIN", "DG"];

/**
 * Droits réservés à l'administrateur et à la DG : ils ne peuvent être attribués
 * ni à un autre rôle ni individuellement.
 */
export const PERMISSIONS_RESERVEES: readonly string[] = ["utilisateurs.gerer"];

/** Code de permission, au format "<module>.<action>" (ex. "tiers.gerer"). */
export type Permission = string;

export const FORMAT_PERMISSION = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;

/** Vérifie un droit. L'administrateur et la DG ont toujours tous les droits. */
export function aLaPermission(role: string | undefined | null, droits: ReadonlySet<string>, permission: Permission): boolean {
  if (!role) return false;
  if (ROLES_TOUS_DROITS.includes(role)) return true;
  if (PERMISSIONS_RESERVEES.includes(permission)) return false;
  return droits.has(permission);
}

/** Raccourci : `peut(session, "tiers.gerer")`. */
export function peut(session: { role: string; droits: ReadonlySet<string> }, permission: Permission): boolean {
  return aLaPermission(session.role, session.droits, permission);
}

/**
 * Droits effectifs : ceux du rôle, plus les exceptions individuelles
 * (accordé = ajouté, retiré = enlevé). Les droits réservés ne passent jamais.
 */
export function droitsEffectifs(
  droitsDuRole: Iterable<string>,
  exceptions: { permissionCode: string; accorde: boolean }[],
): Set<string> {
  const droits = new Set(droitsDuRole);
  for (const e of exceptions) {
    if (e.accorde) droits.add(e.permissionCode);
    else droits.delete(e.permissionCode);
  }
  for (const r of PERMISSIONS_RESERVEES) droits.delete(r);
  return droits;
}

/** Code d'un nouveau rôle à partir de son libellé : « Responsable achats » → "RESPONSABLE_ACHATS". */
export function codeRole(libelle: string): string {
  return libelle
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}
