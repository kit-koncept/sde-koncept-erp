// Manifeste du module 0 (socle). Ses pages sont dans src/app/(app) de la plateforme.
// Fichier de données pures : lu aussi par les scripts (seed, synchronisation des droits).
import type { ManifesteModule } from "@sdek/noyau/modules";

export const manifesteSocle: ManifesteModule = {
  id: "socle",
  numero: 0,
  nom: "Administration",
  description: "Société, utilisateurs, droits, taxes, numérotation, journal.",
  version: "1.1.0",
  permissions: [
    { code: "tableau_de_bord.voir", libelle: "Voir le tableau de bord", rolesParDefaut: ["DIRECTION", "COMMERCIAL", "COMPTABLE", "TECHNIQUE", "LECTURE"] },
    { code: "parametres.voir", libelle: "Voir les paramètres", rolesParDefaut: ["DIRECTION", "COMMERCIAL", "COMPTABLE"] },
    { code: "parametres.gerer", libelle: "Modifier les paramètres", rolesParDefaut: ["DIRECTION"] },
    { code: "utilisateurs.gerer", libelle: "Gérer les utilisateurs et les droits", rolesParDefaut: [] },
    { code: "journal.voir", libelle: "Voir le journal d'activité", rolesParDefaut: ["DIRECTION"] },
  ],
  menu: [
    { libelle: "Société", href: "/parametres/societe", permission: "parametres.voir" },
    { libelle: "Taxes", href: "/parametres/taxes", permission: "parametres.voir" },
    { libelle: "Numérotation", href: "/parametres/numerotation", permission: "parametres.voir" },
    { libelle: "Utilisateurs", href: "/utilisateurs", permission: "utilisateurs.gerer" },
    { libelle: "Droits par rôle", href: "/parametres/droits", permission: "utilisateurs.gerer" },
    { libelle: "Journal d'activité", href: "/journal", permission: "journal.voir" },
  ],
};

/** Premiers segments d'URL utilisés par la plateforme : interdits comme id de module. */
export const ROUTES_RESERVEES = ["parametres", "utilisateurs", "journal", "mon-compte", "connexion", "deconnexion", "api", "socle"];
