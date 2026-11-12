// Manifeste du module 0 (socle). Ses pages sont dans src/app/(app) de la plateforme.
// Fichier de données pures : lu aussi par les scripts (seed, synchronisation des droits).
import type { ManifesteModule } from "@sdek/noyau/modules";

export const manifesteSocle: ManifesteModule = {
  id: "socle",
  numero: 0,
  nom: "Administration",
  description: "Société, utilisateurs, droits, taxes, numérotation, journal, tableaux de bord.",
  version: "1.2.0",
  permissions: [
    { code: "tableau_de_bord.voir", libelle: "Accéder à la page d'accueil", rolesParDefaut: ["DIRECTION", "COMMERCIAL", "COMPTABLE", "TECHNIQUE", "LECTURE"] },
    // Un droit par tableau de bord (DG et administrateur : tous d'office)
    { code: "tableau_de_bord.global", libelle: "Tableau de bord Global", rolesParDefaut: ["DIRECTION"] },
    { code: "tableau_de_bord.commercial", libelle: "Tableau de bord Commercial", rolesParDefaut: ["DIRECTION", "COMMERCIAL"] },
    { code: "tableau_de_bord.financier", libelle: "Tableau de bord Financier", rolesParDefaut: ["DIRECTION", "COMPTABLE"] },
    { code: "tableau_de_bord.administratif", libelle: "Tableau de bord Administratif", rolesParDefaut: ["DIRECTION", "COMPTABLE"] },
    { code: "tableau_de_bord.technique", libelle: "Tableau de bord Technique", rolesParDefaut: ["DIRECTION", "TECHNIQUE"] },
    { code: "tableau_de_bord.delais", libelle: "Tableau de bord Délais de réalisation", rolesParDefaut: ["DIRECTION", "TECHNIQUE"] },
    { code: "parametres.voir", libelle: "Voir les paramètres", rolesParDefaut: ["DIRECTION", "COMMERCIAL", "COMPTABLE"] },
    { code: "parametres.gerer", libelle: "Modifier les paramètres", rolesParDefaut: ["DIRECTION"] },
    { code: "utilisateurs.gerer", libelle: "Gérer les utilisateurs et les droits (réservé administrateur et DG)", rolesParDefaut: [] },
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
export const ROUTES_RESERVEES = [
  "parametres", "utilisateurs", "journal", "mon-compte", "connexion", "deconnexion", "api", "socle", "tableaux-de-bord",
];
