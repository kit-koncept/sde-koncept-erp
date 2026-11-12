// Rôles et vérification des droits.
// Les permissions sont déclarées par chaque module (socle compris) dans son
// manifeste ; la plateforme les enregistre en base (tables `permissions` et
// `droits_roles`) avec leurs rôles par défaut. L'administrateur et la
// Direction générale ajustent ensuite les droits de chaque rôle.

export const ROLES = [
  "ADMIN",
  "DG",
  "DIRECTION",
  "COMMERCIAL",
  "COMPTABLE",
  "TECHNIQUE",
  "LECTURE",
] as const;

export type RoleCode = (typeof ROLES)[number];

export const LIBELLES_ROLES: Record<RoleCode, string> = {
  ADMIN: "Administrateur",
  DG: "Direction générale (DG)",
  DIRECTION: "Direction",
  COMMERCIAL: "Commercial",
  COMPTABLE: "Comptabilité",
  TECHNIQUE: "Technique / Chantier",
  LECTURE: "Consultation seule",
};

/** Ce que recouvre chaque rôle (affiché dans « Droits par rôle » et « Utilisateurs »). */
export const DESCRIPTIONS_ROLES: Record<RoleCode, string> = {
  ADMIN: "Gestion technique de l'application. Tous les droits, y compris utilisateurs et droits.",
  DG: "Direction générale. Tous les droits, y compris utilisateurs et droits.",
  DIRECTION: "Autres membres de la direction : droits cochés ci-dessous.",
  COMMERCIAL: "Prospection, clients, devis.",
  COMPTABLE: "Factures, règlements, fournisseurs, frais, trésorerie.",
  TECHNIQUE: "Chantiers, réunions, stock.",
  LECTURE: "Consultation uniquement (stagiaire, auditeur…) : ne voit que ce qui est coché.",
};

/** Rôles qui ont toujours tous les droits, sans ligne dans `droits_roles`. */
export const ROLES_TOUS_DROITS: readonly RoleCode[] = ["ADMIN", "DG"];

/**
 * Droits réservés à l'administrateur et à la DG : ils ne peuvent pas être
 * attribués à un autre rôle, même par erreur dans « Droits par rôle ».
 */
export const PERMISSIONS_RESERVEES: readonly string[] = ["utilisateurs.gerer"];

/** Rôles dont les droits se règlent dans la page « Droits par rôle ». */
export const ROLES_PARAMETRABLES: readonly RoleCode[] = ROLES.filter((r) => !ROLES_TOUS_DROITS.includes(r));

/** Code de permission, au format "<module>.<action>" (ex. "tiers.gerer"). */
export type Permission = string;

export const FORMAT_PERMISSION = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;

/** Vérifie un droit. L'administrateur et la DG ont toujours tous les droits. */
export function aLaPermission(
  role: string | undefined | null,
  droits: ReadonlySet<string>,
  permission: Permission,
): boolean {
  if (!role || !(ROLES as readonly string[]).includes(role)) return false;
  if (ROLES_TOUS_DROITS.includes(role as RoleCode)) return true;
  if (PERMISSIONS_RESERVEES.includes(permission)) return false;
  return droits.has(permission);
}

/** Raccourci : `peut(session, "tiers.gerer")`. */
export function peut(session: { role: string; droits: ReadonlySet<string> }, permission: Permission): boolean {
  return aLaPermission(session.role, session.droits, permission);
}
