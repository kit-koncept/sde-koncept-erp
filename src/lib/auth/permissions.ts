// Matrice des droits par rôle.
// Chaque module ajoute ses permissions ici ("<module>.voir", "<module>.gerer"…).
// Fichier sans dépendance serveur : utilisable partout, y compris dans les tests.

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

export const PERMISSIONS = [
  // Socle
  "tableau_de_bord.voir",
  "parametres.voir",
  "parametres.gerer",
  "utilisateurs.gerer",
  "journal.voir",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const TOUTES: readonly Permission[] = PERMISSIONS;

export const DROITS_PAR_ROLE: Record<RoleCode, readonly Permission[]> = {
  ADMIN: TOUTES,
  DIRECTION: ["tableau_de_bord.voir", "parametres.voir", "parametres.gerer", "journal.voir"],
  COMMERCIAL: ["tableau_de_bord.voir", "parametres.voir"],
  COMPTABLE: ["tableau_de_bord.voir", "parametres.voir"],
  TECHNIQUE: ["tableau_de_bord.voir"],
  LECTURE: ["tableau_de_bord.voir"],
};

export function aLaPermission(role: string | undefined | null, permission: Permission): boolean {
  if (!role || !(role in DROITS_PAR_ROLE)) return false;
  return DROITS_PAR_ROLE[role as RoleCode].includes(permission);
}
