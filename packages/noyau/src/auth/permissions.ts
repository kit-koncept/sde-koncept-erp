// Rôles et vérification des droits.
// Les permissions ne sont plus écrites ici : chaque module (socle compris)
// les déclare dans son manifeste, et la plateforme les enregistre en base
// (tables `permissions` et `droits_roles`) avec leurs rôles par défaut.
// L'administrateur peut ensuite ajuster les droits de chaque rôle.

export const ROLES = [
  "ADMIN",
  "DIRECTION",
  "COMMERCIAL",
  "COMPTABLE",
  "TECHNIQUE",
  "LECTURE",
] as const;

export type RoleCode = (typeof ROLES)[number];

export const LIBELLES_ROLES: Record<RoleCode, string> = {
  ADMIN: "Administrateur",
  DIRECTION: "Direction",
  COMMERCIAL: "Commercial",
  COMPTABLE: "Comptabilité",
  TECHNIQUE: "Technique / Chantier",
  LECTURE: "Consultation seule",
};

/** Code de permission, au format "<module>.<action>" (ex. "tiers.gerer"). */
export type Permission = string;

export const FORMAT_PERMISSION = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;

/** Vérifie un droit. L'administrateur a toujours tous les droits. */
export function aLaPermission(
  role: string | undefined | null,
  droits: ReadonlySet<string>,
  permission: Permission,
): boolean {
  if (!role || !(ROLES as readonly string[]).includes(role)) return false;
  if (role === "ADMIN") return true;
  return droits.has(permission);
}

/** Raccourci : `peut(session, "tiers.gerer")`. */
export function peut(session: { role: string; droits: ReadonlySet<string> }, permission: Permission): boolean {
  return aLaPermission(session.role, session.droits, permission);
}
