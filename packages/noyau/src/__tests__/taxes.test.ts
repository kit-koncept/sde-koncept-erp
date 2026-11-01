import { describe, expect, it } from "vitest";
import { calculerTotaux, type TaxeParam } from "../taxes";

const TAXES_GABON: TaxeParam[] = [
  { code: "TVA", libelle: "TVA", taux: 18, assiette: "FOURNITURES", sens: "AJOUTEE", ordre: 10, actif: true },
  { code: "CSS", libelle: "CSS", taux: 1, assiette: "FOURNITURES", sens: "AJOUTEE", ordre: 20, actif: true },
  { code: "TPS", libelle: "TPS", taux: 9.5, assiette: "PRESTATIONS", sens: "AJOUTEE", ordre: 30, actif: true },
];

describe("calculerTotaux", () => {
  it("applique TVA + CSS aux fournitures et TPS aux prestations", () => {
    const t = calculerTotaux({ fournituresHT: 1_000_000, prestationsHT: 500_000 }, TAXES_GABON);
    expect(t.totalHT).toBe(1_500_000);
    expect(t.taxes.map((l) => [l.code, l.base, l.montant])).toEqual([
      ["TVA", 1_000_000, 180_000],
      ["CSS", 1_000_000, 10_000],
      ["TPS", 500_000, 47_500],
    ]);
    expect(t.totalTTC).toBe(1_737_500);
    expect(t.netAPayer).toBe(1_737_500);
  });

  it("déduit une taxe retenue à la source du net à payer", () => {
    const taxes = TAXES_GABON.map((x) => (x.code === "TPS" ? { ...x, sens: "RETENUE" as const } : x));
    const t = calculerTotaux({ fournituresHT: 1_000_000, prestationsHT: 500_000 }, taxes);
    expect(t.totalTTC).toBe(1_690_000);
    expect(t.totalRetenues).toBe(47_500);
    expect(t.netAPayer).toBe(1_642_500);
  });

  it("ignore les taxes inactives et respecte l'ordre", () => {
    const taxes = [{ ...TAXES_GABON[2], ordre: 1 }, { ...TAXES_GABON[1], actif: false }, TAXES_GABON[0]];
    const t = calculerTotaux({ fournituresHT: 100, prestationsHT: 100 }, taxes);
    expect(t.taxes.map((l) => l.code)).toEqual(["TPS", "TVA"]);
  });

  it("gère une assiette sur le total général", () => {
    const t = calculerTotaux(
      { fournituresHT: 600, prestationsHT: 400 },
      [{ code: "X", libelle: "X", taux: 10, assiette: "TOUT", sens: "AJOUTEE", ordre: 0, actif: true }],
    );
    expect(t.taxes[0].base).toBe(1000);
    expect(t.totalTTC).toBe(1100);
  });
});
