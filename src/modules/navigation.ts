// Construit le menu de l'application (espaces → modules → pages) selon les droits de l'utilisateur.
import type { SessionUtilisateur } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { TABLEAUX_DE_BORD, permissionTableau } from "@sdek/noyau/tableaux-de-bord";
import type { EntreeNav, EspaceNav } from "@sdek/noyau/ui/coque";
import { ESPACES } from "./catalogue";
import { manifesteSocle } from "./socle";
import { tousLesModules } from "./registry";

/** Pages d'administration du socle réparties en deux sous-sections. */
const SECURITE = new Set(["/utilisateurs", "/parametres/roles", "/parametres/droits", "/journal"]);

export function construireMenu(session: SessionUtilisateur): EspaceNav[] {
  const entrees = new Map<string, EntreeNav[]>(ESPACES.map((e) => [e.id, []]));
  const ajouter = (espace: string, e: EntreeNav) => {
    if (!entrees.has(espace)) entrees.set(espace, []);
    entrees.get(espace)!.push(e);
  };

  // Pilotage : accueil et tableaux de bord
  // Le tableau de bord général est la page d'accueil ; les tableaux thématiques sont regroupés dans « Analyses ».
  if (peut(session, "tableau_de_bord.voir")) ajouter("pilotage", { id: "accueil", nom: "Tableau de bord", icone: "accueil", liens: [{ libelle: "Tableau de bord", href: "/" }] });
  const tableaux = TABLEAUX_DE_BORD.filter((t) => t.id !== "global" && peut(session, permissionTableau(t.id))).map((t) => ({ libelle: t.titre, href: `/tableaux-de-bord/${t.id}` }));
  if (tableaux.length) ajouter("pilotage", { id: "tableaux-de-bord", nom: "Analyses", icone: "tableau", liens: tableaux });

  for (const m of tousLesModules()) {
    const liens = m.menu.filter((l) => peut(session, l.permission)).map(({ libelle, href }) => ({ libelle, href }));
    if (m.id === manifesteSocle.id) {
      const parametres = liens.filter((l) => !SECURITE.has(l.href));
      const securite = liens.filter((l) => SECURITE.has(l.href));
      if (parametres.length) ajouter("administration", { id: "parametres", nom: "Paramètres", icone: "administration", liens: parametres });
      if (securite.length) ajouter("administration", { id: "securite", nom: "Utilisateurs & sécurité", icone: "utilisateur", liens: securite });
      continue;
    }
    if (m.statut === "a_venir") ajouter(m.espace, { id: m.id, nom: m.menu_nom, icone: m.icone, aVenir: true, liens: [] });
    else if (liens.length) ajouter(m.espace, { id: m.id, nom: m.menu_nom, icone: m.icone, liens });
  }

  const noms: Record<string, string> = { ...Object.fromEntries(ESPACES.map((e) => [e.id, e.nom])), autres: "Autres modules" };
  return [...entrees.entries()].filter(([, e]) => e.length > 0).map(([id, e]) => ({ id, nom: noms[id] ?? id, entrees: e }));
}
