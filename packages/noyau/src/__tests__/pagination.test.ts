import { describe, expect, it } from "vitest";
import { lienPage, paginer } from "../pagination";

describe("paginer", () => {
  it("10 lignes par page", () => {
    expect(paginer(1, 23)).toMatchObject({ page: 1, pages: 3, skip: 0, take: 10, de: 1, a: 10 });
    expect(paginer(3, 23)).toMatchObject({ page: 3, skip: 20, de: 21, a: 23 });
  });
  it("page hors limites ou invalide", () => {
    expect(paginer(99, 23).page).toBe(3);
    expect(paginer(-2, 23).page).toBe(1);
    expect(paginer("abc", 23).page).toBe(1);
    expect(paginer(undefined, 0)).toMatchObject({ page: 1, pages: 1, de: 0, a: 0 });
  });
  it("lien en conservant les filtres", () => {
    expect(lienPage("/journal", { utilisateur: "u1", page: "4", ok: "cree" }, 2)).toBe("/journal?utilisateur=u1&page=2");
    expect(lienPage("/journal", { utilisateur: "" }, 1)).toBe("/journal");
  });
});
