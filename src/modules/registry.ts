// =============================================================================
// REGISTRE DES MODULES — cœur de la "plateforme hôte"
// Pour brancher un nouveau module :
//   1. ajouter ses modèles dans prisma/schema.prisma (section dédiée) ;
//   2. ajouter ses permissions dans src/lib/auth/permissions.ts ;
//   3. créer ses pages sous src/app/(app)/<route> ;
//   4. passer son statut à "actif" ici.
// Le menu latéral et le tableau de bord se construisent à partir de ce registre.
// =============================================================================
import type { Permission } from "@/lib/auth/permissions";

export type StatutModule = "actif" | "a_venir";

export type EntreeMenu = {
  libelle: string;
  href: string;
  permission: Permission;
};

export type ModuleDef = {
  id: string;
  numero: number;
  nom: string;
  description: string;
  statut: StatutModule;
  menu: EntreeMenu[];
};

export const MODULES: ModuleDef[] = [
  {
    id: "socle",
    numero: 0,
    nom: "Administration",
    description: "Société, utilisateurs, droits, taxes, numérotation, journal.",
    statut: "actif",
    menu: [
      { libelle: "Société", href: "/parametres/societe", permission: "parametres.voir" },
      { libelle: "Taxes", href: "/parametres/taxes", permission: "parametres.voir" },
      { libelle: "Numérotation", href: "/parametres/numerotation", permission: "parametres.voir" },
      { libelle: "Utilisateurs", href: "/utilisateurs", permission: "utilisateurs.gerer" },
      { libelle: "Journal d'activité", href: "/journal", permission: "journal.voir" },
    ],
  },
  { id: "tiers", numero: 1, nom: "Tiers", description: "Prospects, clients, fournisseurs, contacts.", statut: "a_venir", menu: [] },
  { id: "produits", numero: 2, nom: "Produits & tarifs", description: "Fiches produits, nomenclatures, tarifs d'achat et de vente.", statut: "a_venir", menu: [] },
  { id: "stock", numero: 3, nom: "Stock", description: "Mouvements, valorisation, alertes, rotation.", statut: "a_venir", menu: [] },
  { id: "ventes", numero: 4, nom: "Ventes", description: "Devis, commandes, acomptes, bons de livraison, factures, relances.", statut: "a_venir", menu: [] },
  { id: "achats", numero: 5, nom: "Achats", description: "Commandes et factures fournisseurs, réceptions.", statut: "a_venir", menu: [] },
  { id: "frais", numero: 6, nom: "Frais & charges", description: "Structure, salaires, commissions, déplacements, communication, R&D, impôts.", statut: "a_venir", menu: [] },
  { id: "tresorerie", numero: 7, nom: "Trésorerie", description: "Encaissements, décaissements, trésorerie disponible et prévisionnelle.", statut: "a_venir", menu: [] },
  { id: "marges", numero: 8, nom: "Marges & statistiques", description: "Marge brute, nette, résiduelle ; ventes par client et produit.", statut: "a_venir", menu: [] },
  { id: "btp", numero: 9, nom: "Chantiers BTP", description: "Projets, situations de travaux, réunions, photos, documents.", statut: "a_venir", menu: [] },
  { id: "agenda", numero: 10, nom: "Agenda 360° & planning", description: "Rappels automatiques sur 4 piliers, GANTT.", statut: "a_venir", menu: [] },
];

export function modulesActifs(): ModuleDef[] {
  return MODULES.filter((m) => m.statut === "actif");
}
