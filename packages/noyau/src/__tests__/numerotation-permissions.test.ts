import { describe, expect, it } from "vitest";
import { formaterNumero } from "../numerotation-format";
import { aLaPermission, codeRole, droitsEffectifs, peut } from "../auth/permissions";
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
  const droitsCommercial = new Set(["tiers.voir", "tiers.gerer"]);

  it("l'administrateur et la DG ont toujours tous les droits, même sans ligne en base", () => {
    expect(aLaPermission("ADMIN", new Set(), "nimporte.quoi")).toBe(true);
    expect(aLaPermission("DG", new Set(), "utilisateurs.gerer")).toBe(true);
  });
  it("la gestion des utilisateurs est réservée à l'administrateur et à la DG", () => {
    expect(aLaPermission("DIRECTION", new Set(["utilisateurs.gerer"]), "utilisateurs.gerer")).toBe(false);
    expect(aLaPermission("COMMERCIAL", new Set(["utilisateurs.gerer"]), "utilisateurs.gerer")).toBe(false);
  });
  it("un rôle n'a que les droits qui lui sont attribués", () => {
    expect(aLaPermission("COMMERCIAL", droitsCommercial, "tiers.gerer")).toBe(true);
    expect(aLaPermission("COMMERCIAL", droitsCommercial, "utilisateurs.gerer")).toBe(false);
  });
  it("rôle absent : aucun droit ; rôle créé : seulement ses droits", () => {
    expect(aLaPermission(undefined, droitsCommercial, "tiers.voir")).toBe(false);
    expect(aLaPermission("RESPONSABLE_ACHATS", new Set(["tiers.fournisseurs"]), "tiers.fournisseurs")).toBe(true);
    expect(aLaPermission("RESPONSABLE_ACHATS", new Set(["tiers.fournisseurs"]), "tiers.gerer")).toBe(false);
  });
  it("droits effectifs : rôle + accordés − retirés, jamais les droits réservés", () => {
    const d = droitsEffectifs(["tiers.voir", "tiers.gerer"], [
      { permissionCode: "tiers.exporter", accorde: true },
      { permissionCode: "tiers.gerer", accorde: false },
      { permissionCode: "utilisateurs.gerer", accorde: true },
    ]);
    expect([...d].sort()).toEqual(["tiers.exporter", "tiers.voir"]);
  });
  it("code d'un rôle créé", () => {
    expect(codeRole("Responsable achats")).toBe("RESPONSABLE_ACHATS");
    expect(codeRole("  Chef d'équipe / VRD ")).toBe("CHEF_D_EQUIPE_VRD");
  });
  it("raccourci peut(session, …)", () => {
    expect(peut({ role: "COMMERCIAL", droits: droitsCommercial }, "tiers.voir")).toBe(true);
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
