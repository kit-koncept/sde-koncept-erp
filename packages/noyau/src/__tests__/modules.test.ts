import { describe, expect, it } from "vitest";
import { trouverRoute, verifierManifeste, type ManifesteModule, type RouteModule } from "../modules";

const page = () => null;
const routes: RouteModule[] = [
  { chemin: "", permission: "tiers.voir", Page: page, titre: "accueil" },
  { chemin: "clients", permission: "tiers.voir", Page: page, titre: "liste" },
  { chemin: "clients/nouveau", permission: "tiers.gerer", Page: page, titre: "nouveau" },
  { chemin: "clients/:id", permission: "tiers.voir", Page: page, titre: "fiche" },
  { chemin: "clients/:id/modifier", permission: "tiers.gerer", Page: page, titre: "modifier" },
];

describe("trouverRoute", () => {
  it("accueil du module", () => {
    expect(trouverRoute(routes, [])?.route.titre).toBe("accueil");
  });
  it("segment fixe prioritaire sur un paramètre", () => {
    expect(trouverRoute(routes, ["clients", "nouveau"])?.route.titre).toBe("nouveau");
  });
  it("capture des paramètres", () => {
    const r = trouverRoute(routes, ["clients", "42", "modifier"]);
    expect(r?.route.titre).toBe("modifier");
    expect(r?.params).toEqual({ id: "42" });
  });
  it("route inconnue", () => {
    expect(trouverRoute(routes, ["fournisseurs"])).toBeNull();
    expect(trouverRoute(routes, ["clients", "42", "supprimer"])).toBeNull();
  });
});

describe("verifierManifeste", () => {
  const base: ManifesteModule = {
    id: "tiers",
    numero: 1,
    nom: "Tiers",
    description: "",
    version: "1.0.0",
    permissions: [{ code: "tiers.voir", libelle: "Voir", rolesParDefaut: [] }],
    menu: [{ libelle: "Clients", href: "/tiers/clients", permission: "tiers.voir" }],
  };

  it("manifeste correct", () => {
    expect(verifierManifeste(base)).toEqual([]);
  });
  it("détecte les erreurs", () => {
    const erreurs = verifierManifeste(
      {
        ...base,
        id: "parametres",
        permissions: [{ code: "autre.voir", libelle: "x", rolesParDefaut: [] }],
        menu: [{ libelle: "X", href: "/ailleurs", permission: "tiers.gerer" }],
      },
      ["parametres"],
    );
    expect(erreurs.length).toBe(4);
  });
});
