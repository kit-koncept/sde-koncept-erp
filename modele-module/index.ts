// Point d'entrée du module : manifeste + routes (pages montées sous /__ID__/…).
import type { ModuleDef } from "@sdek/noyau/modules";
import { manifeste } from "./manifeste";
import PageAccueil from "./pages/accueil";

const module__CLASSE__: ModuleDef = {
  ...manifeste,
  routes: [{ chemin: "", permission: "__PERM__.voir", titre: "__NOM__", Page: PageAccueil }],
};

export default module__CLASSE__;
