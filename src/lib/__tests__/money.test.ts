import { describe, expect, it } from "vitest";
import { appliquerTaux, arrondiFCFA, formatFCFA } from "../money";

describe("money", () => {
  it("arrondit au FCFA", () => {
    expect(arrondiFCFA(1234.4)).toBe(1234);
    expect(arrondiFCFA(1234.5)).toBe(1235);
    expect(arrondiFCFA(-1234.5)).toBe(-1235);
  });

  it("formate en FCFA avec séparateur de milliers", () => {
    expect(formatFCFA(1234567)).toBe("1 234 567 FCFA");
    expect(formatFCFA(0)).toBe("0 FCFA");
    expect(formatFCFA(950, false)).toBe("950");
  });

  it("applique un taux décimal", () => {
    expect(appliquerTaux(500_000, 9.5)).toBe(47_500);
    expect(appliquerTaux(333, 18)).toBe(60); // 59,94 → 60
  });

  it("refuse un montant invalide", () => {
    expect(() => arrondiFCFA(NaN)).toThrow();
  });
});
