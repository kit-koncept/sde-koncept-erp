// Feuille de route : modules prévus. Un module listé ici apparaît « à venir »
// tant qu'il n'est pas installé dans modules/ (sous-module Git).
import type { NomIcone } from "@sdek/noyau/ui/icones";

/** Espaces du menu : regroupent les modules par grand domaine. */
export const ESPACES = [
  { id: "pilotage", nom: "Pilotage" },
  { id: "commercial", nom: "Commercial" },
  { id: "logistique", nom: "Achats & logistique" },
  { id: "finance", nom: "Finance" },
  { id: "chantiers", nom: "Chantiers" },
  { id: "administration", nom: "Administration" },
] as const;
export type IdEspace = (typeof ESPACES)[number]["id"];

export type ModulePrevu = { id: string; numero: number; nom: string; description: string; depot: string; espace: IdEspace; icone: NomIcone };

export const CATALOGUE: ModulePrevu[] = [
  { id: "tiers", numero: 1, nom: "Tiers", description: "Prospects, clients, fournisseurs, contacts.", depot: "sde-module-tiers", espace: "commercial", icone: "tiers" },
  { id: "produits", numero: 2, nom: "Produits & tarifs", description: "Fiches produits, nomenclatures, tarifs d'achat et de vente.", depot: "kit-koncept (branche module/produits)", espace: "logistique", icone: "produits" },
  { id: "stock", numero: 3, nom: "Stock", description: "Mouvements, valorisation, alertes, rotation.", depot: "kit-koncept (branche module/stock)", espace: "logistique", icone: "stock" },
  { id: "ventes", numero: 4, nom: "Ventes", description: "Devis, commandes, acomptes, bons de livraison, factures, relances.", depot: "kit-koncept (branche module/ventes)", espace: "commercial", icone: "ventes" },
  { id: "achats", numero: 5, nom: "Achats", description: "Commandes et factures fournisseurs, réceptions.", depot: "kit-koncept (branche module/achats)", espace: "logistique", icone: "achats" },
  { id: "frais", numero: 6, nom: "Frais & charges", description: "Structure, salaires, commissions, déplacements, communication, R&D, impôts.", depot: "kit-koncept (branche module/frais)", espace: "finance", icone: "frais" },
  { id: "tresorerie", numero: 7, nom: "Trésorerie", description: "Encaissements, décaissements, trésorerie disponible et prévisionnelle.", depot: "kit-koncept (branche module/tresorerie)", espace: "finance", icone: "tresorerie" },
  { id: "marges", numero: 8, nom: "Marges & statistiques", description: "Marge brute, nette, résiduelle ; ventes par client et produit.", depot: "kit-koncept (branche module/marges)", espace: "finance", icone: "marges" },
  { id: "btp", numero: 9, nom: "Chantiers BTP", description: "Projets, situations de travaux, réunions, photos, documents.", depot: "kit-koncept (branche module/btp)", espace: "chantiers", icone: "chantier" },
  { id: "agenda", numero: 10, nom: "Agenda 360° & planning", description: "Rappels automatiques sur 4 piliers, GANTT.", depot: "kit-koncept (branche module/agenda)", espace: "pilotage", icone: "agenda" },
];
