import { describe, expect, it } from "vitest";
import { FORMAT_PERMISSION } from "@sdek/noyau/auth/permissions";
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
