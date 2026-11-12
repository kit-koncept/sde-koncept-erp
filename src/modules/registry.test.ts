import { describe, expect, it } from "vitest";
import { FORMAT_PERMISSION, PERMISSIONS_RESERVEES } from "@sdek/noyau/auth/permissions";
import { TABLEAUX_DE_BORD, permissionTableau } from "@sdek/noyau/tableaux-de-bord";
import { CATALOGUE } from "./catalogue";
import { manifesteSocle, ROUTES_RESERVEES } from "./socle";

describe("plateforme", () => {
  it("les permissions du socle sont bien formées et utilisées par le menu", () => {
    const codes = new Set(manifesteSocle.permissions.map((p) => p.code));
    for (const c of codes) expect(c).toMatch(FORMAT_PERMISSION);
    for (const e of manifesteSocle.menu) expect(codes.has(e.permission)).toBe(true);
  });

  it("aucun module du catalogue n'utilise une route réservée", () => {
    for (const m of CATALOGUE) expect(ROUTES_RESERVEES).not.toContain(m.id);
  });

  it("numéros et identifiants du catalogue uniques", () => {
    expect(new Set(CATALOGUE.map((m) => m.id)).size).toBe(CATALOGUE.length);
    expect(new Set(CATALOGUE.map((m) => m.numero)).size).toBe(CATALOGUE.length);
  });
});


describe("tableaux de bord et droits réservés", () => {
  const codes = new Set(manifesteSocle.permissions.map((p) => p.code));
  it("chaque tableau de bord a son droit déclaré par le socle", () => {
    for (const t of TABLEAUX_DE_BORD) expect(codes.has(permissionTableau(t.id))).toBe(true);
  });
  it("les droits réservés sont déclarés sans rôle par défaut", () => {
    for (const c of PERMISSIONS_RESERVEES) {
      expect(manifesteSocle.permissions.find((p) => p.code === c)?.rolesParDefaut).toEqual([]);
    }
  });
  it("les modules prévus qui alimentent les tableaux existent dans le catalogue", () => {
    const ids = new Set(CATALOGUE.map((c) => c.id));
    for (const t of TABLEAUX_DE_BORD) for (const m of t.alimentePar) expect(ids.has(m)).toBe(true);
  });
});
