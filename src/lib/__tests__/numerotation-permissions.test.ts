import { describe, expect, it } from "vitest";
import { formaterNumero } from "../numerotation-format";
import { aLaPermission, DROITS_PAR_ROLE, PERMISSIONS } from "../auth/permissions";
import { motDePasseValide } from "../auth/password";

describe("formaterNumero", () => {
  it("format par défaut", () => {
    expect(formaterNumero({ format: "{PREFIXE}-{AAAA}-{NUM}", prefixe: "DEV", annee: 2026, numero: 7, longueurNumero: 4 })).toBe("DEV-2026-0007");
  });
  it("année courte et numéro long", () => {
    expect(formaterNumero({ format: "{PREFIXE}{AA}/{NUM}", prefixe: "FAC", annee: 2026, numero: 123456, longueurNumero: 4 })).toBe("FAC26/123456");
  });
});

describe("permissions", () => {
  it("l'administrateur a toutes les permissions", () => {
    for (const p of PERMISSIONS) expect(aLaPermission("ADMIN", p)).toBe(true);
  });
  it("seul l'administrateur gère les utilisateurs", () => {
    const roles = Object.keys(DROITS_PAR_ROLE).filter((r) => aLaPermission(r, "utilisateurs.gerer"));
    expect(roles).toEqual(["ADMIN"]);
  });
  it("rôle inconnu ou absent : aucun droit", () => {
    expect(aLaPermission("PIRATE", "tableau_de_bord.voir")).toBe(false);
    expect(aLaPermission(undefined, "tableau_de_bord.voir")).toBe(false);
  });
});

describe("motDePasseValide", () => {
  it("refuse les mots de passe faibles", () => {
    expect(motDePasseValide("court1")).not.toBeNull();
    expect(motDePasseValide("sanschiffre")).not.toBeNull();
    expect(motDePasseValide("12345678")).not.toBeNull();
    expect(motDePasseValide("Solide2026")).toBeNull();
  });
});
