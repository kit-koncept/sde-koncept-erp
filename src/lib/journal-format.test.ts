import { describe, expect, it } from "vitest";
import { detailsLisibles, libelleChamp, valeurLisible } from "./journal-format";

describe("journal lisible", () => {
  it("noms de champs", () => {
    expect(libelleChamp("raisonSociale")).toBe("raison sociale");
    expect(libelleChamp("delai_paiement")).toBe("delai paiement");
  });
  it("valeurs", () => {
    expect(valeurLisible(null)).toBe("(vide)");
    expect(valeurLisible(true)).toBe("oui");
    expect(valeurLisible({ q: "ndong", ville: undefined })).toBe("q ndong");
  });
  it("modification champ par champ", () => {
    expect(detailsLisibles({ ville: { avant: "Libreville", apres: "Owendo" } })).toEqual(["ville : Libreville → Owendo"]);
  });
  it("forme avant / après complète : seulement ce qui change", () => {
    expect(detailsLisibles({ avant: { taux: 9.5, sens: "AJOUTEE" }, apres: { taux: 9.5, sens: "RETENUE" } })).toEqual(["sens : AJOUTEE → RETENUE"]);
  });
  it("droits ajoutés / retirés et valeurs simples", () => {
    expect(detailsLisibles({ ajoutes: ["COMMERCIAL|tiers.exporter"], retires: [] })).toEqual(["droits ajoutés : COMMERCIAL|tiers.exporter"]);
    expect(detailsLisibles({ numero: "PRO-00001", nature: "PROSPECT" })).toEqual(["numero : PRO-00001", "nature : PROSPECT"]);
    expect(detailsLisibles(null)).toEqual([]);
  });
});
