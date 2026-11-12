// =============================================================================
// TABLEAUX DE BORD de la plateforme.
// Chaque tableau a son propre droit d'accès (tableau_de_bord.<id>).
// Les modules y ajoutent leurs indicateurs (voir `Indicateur` dans modules.ts).
// =============================================================================

export const TABLEAUX_DE_BORD = [
  {
    id: "global",
    titre: "Global",
    description: "Vue d'ensemble de l'activité : chiffres clés de tous les services.",
    alimentePar: ["tiers", "ventes", "achats", "tresorerie", "marges", "btp"],
  },
  {
    id: "commercial",
    titre: "Commercial",
    description: "Prospection, relances, devis, commandes, chiffre d'affaires par client et par produit.",
    alimentePar: ["tiers", "ventes", "marges"],
  },
  {
    id: "financier",
    titre: "Financier",
    description: "Facturation, encaissements, impayés, trésorerie, marges brute, nette et résiduelle.",
    alimentePar: ["ventes", "achats", "frais", "tresorerie", "marges"],
  },
  {
    id: "administratif",
    titre: "Administratif",
    description: "Démarches et échéances : permis, déclarations, assurances, frais de structure, salaires.",
    alimentePar: ["frais", "btp", "agenda"],
  },
  {
    id: "technique",
    titre: "Technique",
    description: "Chantiers en cours, avancement, réunions de chantier, stock et approvisionnements.",
    alimentePar: ["btp", "stock", "achats"],
  },
  {
    id: "delais",
    titre: "Délais de réalisation",
    description: "Respect des plannings : jalons, retards, livraisons et situations de travaux.",
    alimentePar: ["btp", "agenda", "ventes"],
  },
] as const;

export type IdTableauDeBord = (typeof TABLEAUX_DE_BORD)[number]["id"];

export function permissionTableau(id: IdTableauDeBord): string {
  return `tableau_de_bord.${id}`;
}

export function tableauDeBord(id: string) {
  return TABLEAUX_DE_BORD.find((t) => t.id === id);
}
