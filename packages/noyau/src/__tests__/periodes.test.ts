import { describe, expect, it } from "vitest";
import { calculerPeriode, dansPeriode, dateIso, decalerPeriode, evolution, lireDateIso, lirePeriode, parametresPeriode, periodeLibre } from "../periodes";

// Jeudi 12 novembre 2026, 10h00 à Libreville
const ref = new Date("2026-11-12T09:00:00Z");
const iso = (d: Date) => d.toISOString();

describe("calculerPeriode (heure du Gabon, UTC+1)", () => {
  it("jour", () => {
    const p = calculerPeriode("jour", ref);
    expect(iso(p.debut)).toBe("2026-11-11T23:00:00.000Z");
    expect(iso(p.fin)).toBe("2026-11-12T23:00:00.000Z");
    expect(p.libelle).toBe("12/11/2026");
  });
  it("semaine du lundi au dimanche", () => {
    const p = calculerPeriode("semaine", ref);
    expect(dateIso(p.debut)).toBe("2026-11-09");
    expect(dateIso(p.fin)).toBe("2026-11-16");
    expect(p.libelle).toBe("Semaine du 09/11/2026 au 15/11/2026");
  });
  it("mois, trimestre, semestre, année", () => {
    expect(calculerPeriode("mois", ref).libelle).toBe("Novembre 2026");
    expect(dateIso(calculerPeriode("mois", ref).fin)).toBe("2026-12-01");
    const t = calculerPeriode("trimestre", ref);
    expect([dateIso(t.debut), dateIso(t.fin), t.libelle]).toEqual(["2026-10-01", "2027-01-01", "4e trimestre 2026"]);
    const s = calculerPeriode("semestre", ref);
    expect([dateIso(s.debut), dateIso(s.fin), s.libelle]).toEqual(["2026-07-01", "2027-01-01", "2e semestre 2026"]);
    expect(calculerPeriode("trimestre", new Date("2026-02-01T12:00:00Z")).libelle).toBe("1er trimestre 2026");
    const a = calculerPeriode("annee", ref);
    expect([dateIso(a.debut), dateIso(a.fin)]).toEqual(["2026-01-01", "2027-01-01"]);
  });
  it("23h30 à Libreville le 31/12 appartient encore à l'année en cours", () => {
    const tard = new Date("2026-12-31T22:30:00Z"); // 23:30 à Libreville
    expect(calculerPeriode("annee", tard).libelle).toBe("Année 2026");
    expect(calculerPeriode("jour", tard).libelle).toBe("31/12/2026");
  });
});

describe("navigation", () => {
  it("période précédente / suivante", () => {
    expect(decalerPeriode(calculerPeriode("mois", ref), -1).libelle).toBe("Octobre 2026");
    expect(decalerPeriode(calculerPeriode("mois", ref), 2).libelle).toBe("Janvier 2027");
    expect(decalerPeriode(calculerPeriode("trimestre", ref), 1).libelle).toBe("1er trimestre 2027");
    expect(decalerPeriode(calculerPeriode("semaine", ref), -1).libelle).toBe("Semaine du 02/11/2026 au 08/11/2026");
    expect(decalerPeriode(calculerPeriode("jour", ref), 20).libelle).toBe("02/12/2026");
    expect(decalerPeriode(calculerPeriode("annee", ref), -1).libelle).toBe("Année 2025");
  });
  it("dates libres de même durée", () => {
    const p = periodeLibre(lireDateIso("2026-11-01")!, lireDateIso("2026-11-10")!);
    expect(p.libelle).toBe("Du 01/11/2026 au 10/11/2026");
    expect(decalerPeriode(p, -1).libelle).toBe("Du 22/10/2026 au 31/10/2026");
  });
});

describe("lecture depuis l'URL", () => {
  it("par défaut : mois en cours", () => {
    expect(lirePeriode({}, ref).libelle).toBe("Novembre 2026");
  });
  it("type + référence", () => {
    expect(lirePeriode(new URLSearchParams("periode=trimestre&ref=2026-03-15"), ref).libelle).toBe("1er trimestre 2026");
  });
  it("dates libres (ordre inversé accepté) et aller-retour", () => {
    const p = lirePeriode({ periode: "personnalisee", du: "2026-11-30", au: "2026-11-01" }, ref);
    expect(p.libelle).toBe("Du 01/11/2026 au 30/11/2026");
    expect(parametresPeriode(p)).toEqual({ periode: "personnalisee", du: "2026-11-01", au: "2026-11-30" });
  });
  it("valeurs invalides ignorées", () => {
    expect(lirePeriode({ periode: "siecle" }, ref).libelle).toBe("Novembre 2026");
    expect(lirePeriode({ periode: "jour", ref: "2026-02-31" }, ref).libelle).toBe("12/11/2026");
    expect(lirePeriode({ periode: "personnalisee", du: "x" }, ref).libelle).toBe("Novembre 2026");
  });
});

describe("utilitaires", () => {
  it("filtre Prisma et évolution", () => {
    const p = calculerPeriode("jour", ref);
    expect(dansPeriode(p)).toEqual({ gte: p.debut, lt: p.fin });
    expect(evolution(12, 10)).toBe(20);
    expect(evolution(5, 10)).toBe(-50);
    expect(evolution(3, 0)).toBeNull();
  });
});
