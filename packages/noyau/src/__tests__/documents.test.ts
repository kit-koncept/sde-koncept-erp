import { describe, expect, it } from "vitest";
import { calculerDocument, lireLignes, lireMontant, lireNombre, montantLigne, statutPaiement } from "../documents";
import { montantEnLettres } from "../ui/document";
import { dateSaisie, joursEntre, valeurDate } from "../dates";
import { lireFichier } from "../fichiers";
import type { TaxeParam } from "../taxes";

const TAXES: TaxeParam[] = [
  { code: "TVA", libelle: "TVA", taux: 18, assiette: "FOURNITURES", sens: "AJOUTEE", ordre: 1, actif: true },
  { code: "CSS", libelle: "CSS", taux: 1, assiette: "TOUT", sens: "AJOUTEE", ordre: 2, actif: true },
  { code: "TPS", libelle: "TPS", taux: 9.5, assiette: "PRESTATIONS", sens: "RETENUE", ordre: 3, actif: true },
];

describe("lignes de document", () => {
  it("montant d'une ligne avec remise, arrondi au FCFA", () => {
    expect(montantLigne({ quantite: 3, prixUnitaireHT: 12_500, remisePourcent: 10 })).toBe(33_750);
    expect(montantLigne({ quantite: 2.5, prixUnitaireHT: 333 })).toBe(833);
    expect(montantLigne({ quantite: 5, prixUnitaireHT: 1000, titre: true })).toBe(0);
  });

  it("répartit fournitures / prestations et applique les taxes paramétrées", () => {
    const c = calculerDocument(
      [
        { designation: "Ciment CPJ 45", nature: "FOURNITURE", quantite: 100, prixUnitaireHT: 6_000, coutUnitaire: 4_800 },
        { designation: "LOT 1", nature: "FOURNITURE", quantite: 0, prixUnitaireHT: 0, titre: true },
        { designation: "Main d'œuvre maçonnerie", nature: "PRESTATION", quantite: 10, prixUnitaireHT: 25_000 },
      ],
      TAXES,
    );
    expect(c.totalFournituresHT).toBe(600_000);
    expect(c.totalPrestationsHT).toBe(250_000);
    expect(c.taxes.find((t) => t.code === "TVA")?.montant).toBe(108_000);
    expect(c.taxes.find((t) => t.code === "CSS")?.montant).toBe(8_500);
    expect(c.totalTTC).toBe(966_500);
    expect(c.netAPayer).toBe(966_500 - 23_750);
    expect(c.coutTotal).toBe(480_000);
  });

  it("remise globale répartie au prorata", () => {
    const c = calculerDocument(
      [
        { designation: "A", nature: "FOURNITURE", quantite: 1, prixUnitaireHT: 1_000_000 },
        { designation: "B", nature: "PRESTATION", quantite: 1, prixUnitaireHT: 500_000 },
      ],
      [],
      10,
    );
    expect(c.totalBrutHT).toBe(1_500_000);
    expect(c.remiseGlobale).toBe(150_000);
    expect(c.totalFournituresHT).toBe(900_000);
    expect(c.totalPrestationsHT).toBe(450_000);
  });

  it("lit les lignes de l'éditeur et refuse les lignes invalides", () => {
    const ok = lireLignes(JSON.stringify([{ designation: "Sable", nature: "FOURNITURE", quantite: "2,5", prixUnitaireHT: "15 000", unite: "m³" }, { titre: true, designation: "Lot 2" }]));
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.lignes[0].quantite).toBe(2.5);
      expect(ok.lignes[0].prixUnitaireHT).toBe(15_000);
      expect(ok.lignes[1].titre).toBe(true);
    }
    expect(lireLignes("pas du json").ok).toBe(false);
    expect(lireLignes(JSON.stringify([{ designation: "", nature: "FOURNITURE", quantite: 1, prixUnitaireHT: 1 }])).ok).toBe(false);
    expect(lireLignes(JSON.stringify([{ titre: true, designation: "Seulement un titre" }]))).toEqual({ ok: false, erreur: "lignes-vides" });
  });

  it("nombres et montants saisis à la française", () => {
    expect(lireNombre("1 500 000")).toBe(1_500_000);
    expect(lireNombre("9,5")).toBe(9.5);
    expect(lireNombre("")).toBeNull();
    expect(lireMontant("12 345,6")).toBe(12_346);
  });

  it("statut de paiement", () => {
    expect(statutPaiement(100_000, 0)).toBe("NON_REGLE");
    expect(statutPaiement(100_000, 40_000)).toBe("PARTIEL");
    expect(statutPaiement(100_000, 100_000)).toBe("REGLE");
    expect(statutPaiement(0, 0)).toBe("REGLE");
  });
});

describe("montant en lettres", () => {
  it("écrit les montants en français", () => {
    expect(montantEnLettres(0)).toBe("zéro franc CFA");
    expect(montantEnLettres(1)).toBe("un franc CFA");
    expect(montantEnLettres(71)).toBe("soixante et onze francs CFA");
    expect(montantEnLettres(80)).toBe("quatre-vingts francs CFA");
    expect(montantEnLettres(97)).toBe("quatre-vingt-dix-sept francs CFA");
    expect(montantEnLettres(200)).toBe("deux cents francs CFA");
    expect(montantEnLettres(1_000)).toBe("mille francs CFA");
    expect(montantEnLettres(1_250_300)).toBe("un million deux cent cinquante mille trois cents francs CFA");
    expect(montantEnLettres(966_500)).toBe("neuf cent soixante-six mille cinq cents francs CFA");
  });
});

describe("dates (heure du Gabon)", () => {
  it("lit une date saisie et calcule les écarts", () => {
    const d = dateSaisie("2026-11-21");
    expect(d.toISOString()).toBe("2026-11-20T23:00:00.000Z");
    expect(valeurDate(d)).toBe("2026-11-21");
    expect(joursEntre(dateSaisie("2026-11-21"), dateSaisie("2026-12-01T18:00"))).toBe(10);
  });
});

describe("fichiers", () => {
  it("contrôle le type et la taille", async () => {
    expect(await lireFichier(null)).toBeNull();
    expect(await lireFichier(new File(["x"], "a.exe", { type: "application/x-msdownload" }))).toBe("fichier-format");
    expect(await lireFichier(new File(["x".repeat(20)], "a.pdf", { type: "application/pdf" }), undefined, 10)).toBe("fichier-taille");
    const f = await lireFichier(new File(["bonjour"], "re/çu.pdf", { type: "application/pdf" }));
    expect(f && typeof f === "object" && f.nom).toBe("re_çu.pdf");
  });
});

import { formatCompact, variation } from "../money";

describe("montants compacts et variations (tableaux de bord)", () => {
  it("format compact", () => {
    expect(formatCompact(1_250_000)).toBe("1,3 M");
    expect(formatCompact(45_000)).toBe("45 k");
    expect(formatCompact(-2_500_000_000)).toBe("-2,5 Md");
    expect(formatCompact(800)).toBe("800");
  });
  it("variation en %", () => {
    expect(variation(110, 100)).toBe(10);
    expect(variation(75, 100)).toBe(-25);
    expect(variation(5, 0)).toBeNull();
  });
});
