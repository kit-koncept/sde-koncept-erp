// Manifeste du module 0 (socle). Ses pages sont dans src/app/(app) de la plateforme.
// Fichier de données pures : lu aussi par les scripts (seed, synchronisation des droits).
import type { ManifesteModule } from "@sdek/noyau/modules";

export const manifesteSocle: ManifesteModule = {
  id: "socle",
  numero: 0,
  nom: "Administration",
  description: "Société, utilisateurs, droits, taxes, numérotation, comptes de trésorerie, journal, tableaux de bord.",
  version: "1.8.0",
  permissions: [
    { code: "tableau_de_bord.voir", libelle: "Accéder à la page d'accueil", rolesParDefaut: ["DIRECTION", "COMMERCIAL", "COMPTABLE", "SECRETARIAT", "TECHNIQUE", "CHEF_CHANTIER", "LECTURE"] },
    // Un droit par tableau de bord (DG et administrateur : tous d'office)
    { code: "tableau_de_bord.global", libelle: "Tableau de bord Global", rolesParDefaut: ["DIRECTION"] },
    { code: "tableau_de_bord.commercial", libelle: "Tableau de bord Commercial", rolesParDefaut: ["DIRECTION", "COMMERCIAL"] },
    { code: "tableau_de_bord.financier", libelle: "Tableau de bord Financier", rolesParDefaut: ["DIRECTION", "COMPTABLE"] },
    { code: "tableau_de_bord.administratif", libelle: "Tableau de bord Administratif", rolesParDefaut: ["DIRECTION", "COMPTABLE", "SECRETARIAT"] },
    { code: "tableau_de_bord.technique", libelle: "Tableau de bord Technique", rolesParDefaut: ["DIRECTION", "TECHNIQUE", "CHEF_CHANTIER"] },
    { code: "tableau_de_bord.delais", libelle: "Tableau de bord Délais de réalisation", rolesParDefaut: ["DIRECTION", "TECHNIQUE", "CHEF_CHANTIER"] },
    { code: "parametres.voir", libelle: "Voir les paramètres", rolesParDefaut: ["DIRECTION", "COMMERCIAL", "COMPTABLE", "SECRETARIAT"] },
    { code: "parametres.gerer", libelle: "Modifier les paramètres", rolesParDefaut: ["DIRECTION"] },
    { code: "utilisateurs.gerer", libelle: "Gérer les utilisateurs et les droits (réservé administrateur et DG)", rolesParDefaut: [] },
    { code: "journal.voir", libelle: "Voir le journal d'activité", rolesParDefaut: ["DIRECTION"] },
  ],
  menu: [
    { libelle: "Société", href: "/parametres/societe", permission: "parametres.voir" },
    { libelle: "Taxes", href: "/parametres/taxes", permission: "parametres.voir" },
    { libelle: "Numérotation", href: "/parametres/numerotation", permission: "parametres.voir" },
    { libelle: "Comptes de trésorerie", href: "/parametres/comptes", permission: "parametres.voir" },
    { libelle: "Messagerie", href: "/parametres/messagerie", permission: "parametres.voir" },
    { libelle: "Utilisateurs", href: "/utilisateurs", permission: "utilisateurs.gerer" },
    { libelle: "Rôles", href: "/parametres/roles", permission: "utilisateurs.gerer" },
    { libelle: "Droits par rôle", href: "/parametres/droits", permission: "utilisateurs.gerer" },
    { libelle: "Journal d'activité", href: "/journal", permission: "journal.voir" },
  ],
  entites: {
    Utilisateur: { libelle: "Utilisateur", lien: "/utilisateurs" },
    Societe: { libelle: "Paramètres société", lien: "/parametres/societe" },
    Taxe: { libelle: "Taxe", lien: "/parametres/taxes" },
    SequenceDocument: { libelle: "Numérotation", lien: "/parametres/numerotation" },
    DroitRole: { libelle: "Droits par rôle", lien: "/parametres/droits" },
    Role: { libelle: "Rôle", lien: "/parametres/roles" },
    CompteTresorerie: { libelle: "Compte de trésorerie", lien: "/parametres/comptes" },
    Messagerie: { libelle: "Messagerie", lien: "/parametres/messagerie" },
    DroitUtilisateur: { libelle: "Droits individuels", lien: "/utilisateurs/:id/droits" },
  },
};

/** Premiers segments d'URL utilisés par la plateforme : interdits comme id de module. */
export const ROUTES_RESERVEES = [
  "parametres", "utilisateurs", "journal", "mon-compte", "connexion", "deconnexion", "api", "socle", "tableaux-de-bord",
];
