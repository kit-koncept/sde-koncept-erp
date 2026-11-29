// Documents à lignes (devis, commandes, factures, achats…) : calcul des montants.
// Les taxes viennent toujours de la table « taxes » (calculerTotaux), jamais en dur.
import { z } from "zod";
import { arrondiFCFA } from "./money";
import { calculerTotaux, type TaxeParam, type Totaux } from "./taxes";

export const NATURES_LIGNE = { FOURNITURE: "Fourniture", PRESTATION: "Prestation" } as const;
export type NatureLigne = keyof typeof NATURES_LIGNE;

export type LigneSaisie = {
  articleId?: number | null;
  reference?: string | null;
  designation: string;
  nature: NatureLigne;
  unite?: string | null;
  quantite: number;
  prixUnitaireHT: number;
  remisePourcent?: number;
  /** Coût d'achat unitaire au moment de la vente (pour les marges). */
  coutUnitaire?: number | null;
  /** Ligne de titre / commentaire, sans montant. */
  titre?: boolean;
};

export type LigneCalculee = LigneSaisie & { montantHT: number; coutTotal: number };

/** Montant HT d'une ligne : quantité × PU × (1 − remise), arrondi au FCFA. */
export function montantLigne(l: Pick<LigneSaisie, "quantite" | "prixUnitaireHT" | "remisePourcent" | "titre">): number {
  if (l.titre) return 0;
  const remise = Math.min(Math.max(l.remisePourcent ?? 0, 0), 100);
  return arrondiFCFA(l.quantite * l.prixUnitaireHT * (1 - remise / 100));
}

export type CalculDocument = Totaux & {
  lignes: LigneCalculee[];
  /** Remise globale en FCFA, répartie sur fournitures et prestations au prorata. */
  remiseGlobale: number;
  totalBrutHT: number;
  coutTotal: number;
};

/**
 * Calcule toutes les lignes, applique une remise globale (en %) et les taxes.
 * La remise globale est répartie au prorata entre fournitures et prestations
 * pour que chaque taxe garde la bonne assiette.
 */
export function calculerDocument(lignes: LigneSaisie[], taxes: TaxeParam[], remiseGlobalePourcent = 0): CalculDocument {
  const calculees: LigneCalculee[] = lignes.map((l) => ({
    ...l,
    montantHT: montantLigne(l),
    coutTotal: l.titre ? 0 : arrondiFCFA((l.coutUnitaire ?? 0) * l.quantite),
  }));
  const brutF = calculees.filter((l) => l.nature === "FOURNITURE").reduce((s, l) => s + l.montantHT, 0);
  const brutP = calculees.filter((l) => l.nature === "PRESTATION").reduce((s, l) => s + l.montantHT, 0);
  const taux = Math.min(Math.max(remiseGlobalePourcent, 0), 100) / 100;
  const remiseF = arrondiFCFA(brutF * taux);
  const remiseP = arrondiFCFA(brutP * taux);
  const totaux = calculerTotaux({ fournituresHT: brutF - remiseF, prestationsHT: brutP - remiseP }, taxes);
  return {
    ...totaux,
    lignes: calculees,
    remiseGlobale: remiseF + remiseP,
    totalBrutHT: brutF + brutP,
    coutTotal: calculees.reduce((s, l) => s + l.coutTotal, 0),
  };
}

/** Lit un nombre saisi en français : "1 500 000", "2,5", "12.75". */
export function lireNombre(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const t = v.replace(/[\s  ]/g, "").replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const nombre = (min: number, max: number) =>
  z.preprocess((v) => lireNombre(v) ?? (v === "" || v == null ? 0 : NaN), z.number().min(min).max(max));

export const schemaLigne = z.object({
  articleId: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().positive().nullable()).optional(),
  reference: z.string().trim().max(60).nullable().optional(),
  designation: z.string().trim().min(1, "Désignation obligatoire").max(2000),
  nature: z.enum(["FOURNITURE", "PRESTATION"]),
  unite: z.string().trim().max(20).nullable().optional(),
  quantite: nombre(-1_000_000, 1_000_000_000),
  prixUnitaireHT: nombre(-100_000_000_000, 100_000_000_000).transform(arrondiFCFA),
  remisePourcent: nombre(0, 100).optional(),
  coutUnitaire: z.preprocess((v) => (v === "" || v == null ? null : lireNombre(v)), z.number().nullable()).optional(),
  titre: z.boolean().optional(),
});

/** Lit les lignes envoyées par l'éditeur de lignes (champ caché JSON « lignes »). */
export function lireLignes(json: unknown): { ok: true; lignes: LigneSaisie[] } | { ok: false; erreur: string } {
  let brut: unknown;
  try {
    brut = typeof json === "string" ? JSON.parse(json) : json;
  } catch {
    return { ok: false, erreur: "lignes-invalides" };
  }
  if (!Array.isArray(brut)) return { ok: false, erreur: "lignes-invalides" };
  const lignes: LigneSaisie[] = [];
  for (const l of brut) {
    if (l && typeof l === "object" && (l as { titre?: boolean }).titre) {
      const d = String((l as { designation?: unknown }).designation ?? "").trim();
      if (d) lignes.push({ designation: d.slice(0, 2000), nature: "FOURNITURE", quantite: 0, prixUnitaireHT: 0, titre: true });
      continue;
    }
    const r = schemaLigne.safeParse(l);
    if (!r.success) return { ok: false, erreur: "lignes-invalides" };
    lignes.push(r.data as LigneSaisie);
  }
  if (!lignes.some((l) => !l.titre)) return { ok: false, erreur: "lignes-vides" };
  return { ok: true, lignes };
}

/** Modes de règlement (encaissements et paiements). */
export const MODES_REGLEMENT = {
  VIREMENT: "Virement",
  CHEQUE: "Chèque",
  ESPECES: "Espèces",
  MOBILE_MONEY: "Mobile money (Airtel / Moov)",
  CARTE: "Carte bancaire",
  COMPENSATION: "Compensation",
  AUTRE: "Autre",
} as const;
export type ModeReglement = keyof typeof MODES_REGLEMENT;

/** Statut de paiement d'un document selon ce qui a été réglé. */
export function statutPaiement(net: number, regle: number): "NON_REGLE" | "PARTIEL" | "REGLE" {
  if (net <= 0 || regle >= net) return "REGLE";
  return regle > 0 ? "PARTIEL" : "NON_REGLE";
}

export const LIBELLES_STATUT_PAIEMENT = { NON_REGLE: "Non réglé", PARTIEL: "Réglé en partie", REGLE: "Réglé" } as const;

/** Lit un montant FCFA saisi ("1 500 000") ; null si vide ou invalide. */
export function lireMontant(v: unknown): number | null {
  const n = lireNombre(v);
  return n === null ? null : arrondiFCFA(n);
}
