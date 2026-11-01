// Manifeste du module : données pures, lues par la plateforme sans charger l'interface.
import type { ManifesteModule } from "@sdek/noyau/modules";

export const manifeste: ManifesteModule = {
  id: "__ID__",
  numero: __NUMERO__,
  nom: "__NOM__",
  description: "__DESCRIPTION__",
  version: "0.1.0",
  dependances: [],
  permissions: [
    { code: "__PERM__.voir", libelle: "Voir le module __NOM__", rolesParDefaut: ["DIRECTION"] },
    { code: "__PERM__.gerer", libelle: "Gérer le module __NOM__", rolesParDefaut: ["DIRECTION"] },
  ],
  menu: [{ libelle: "Accueil", href: "/__ID__", permission: "__PERM__.voir" }],
};
