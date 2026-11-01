// Moteur de calcul des taxes, entièrement piloté par la table "taxes".
// Réutilisé par les devis, commandes et factures (modules suivants).
import { appliquerTaux, arrondiFCFA } from "./money";

export type Assiette = "FOURNITURES" | "PRESTATIONS" | "TOUT";
export type Sens = "AJOUTEE" | "RETENUE";

export type TaxeParam = {
  code: string;
  libelle: string;
  taux: number; // en %
  assiette: Assiette;
  sens: Sens;
  ordre: number;
  actif: boolean;
};

export type LigneTaxe = {
  code: string;
  libelle: string;
  taux: number;
  assiette: Assiette;
  sens: Sens;
  base: number;
  montant: number;
};

export type Totaux = {
  totalFournituresHT: number;
  totalPrestationsHT: number;
  totalHT: number;
  taxes: LigneTaxe[];
  totalTaxesAjoutees: number;
  totalRetenues: number;
  totalTTC: number; // HT + taxes ajoutées
  netAPayer: number; // TTC − retenues à la source
};

export function calculerTotaux(
  montants: { fournituresHT: number; prestationsHT: number },
  taxes: TaxeParam[],
): Totaux {
  const totalFournituresHT = arrondiFCFA(montants.fournituresHT);
  const totalPrestationsHT = arrondiFCFA(montants.prestationsHT);
  const totalHT = totalFournituresHT + totalPrestationsHT;

  const bases: Record<Assiette, number> = {
    FOURNITURES: totalFournituresHT,
    PRESTATIONS: totalPrestationsHT,
    TOUT: totalHT,
  };

  const lignes: LigneTaxe[] = taxes
    .filter((t) => t.actif)
    .sort((a, b) => a.ordre - b.ordre)
    .map((t) => ({
      code: t.code,
      libelle: t.libelle,
      taux: t.taux,
      assiette: t.assiette,
      sens: t.sens,
      base: bases[t.assiette],
      montant: appliquerTaux(bases[t.assiette], t.taux),
    }));

  const totalTaxesAjoutees = lignes
    .filter((l) => l.sens === "AJOUTEE")
    .reduce((s, l) => s + l.montant, 0);
  const totalRetenues = lignes
    .filter((l) => l.sens === "RETENUE")
    .reduce((s, l) => s + l.montant, 0);
  const totalTTC = totalHT + totalTaxesAjoutees;

  return {
    totalFournituresHT,
    totalPrestationsHT,
    totalHT,
    taxes: lignes,
    totalTaxesAjoutees,
    totalRetenues,
    totalTTC,
    netAPayer: totalTTC - totalRetenues,
  };
}
