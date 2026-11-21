// Mise en forme lisible des lignes du journal d'activité (fonctions pures, testées).

export const LIBELLES_ACTIONS: Record<string, string> = {
  CONNEXION: "Connexion",
  ECHEC_CONNEXION: "Échec de connexion",
  DECONNEXION: "Déconnexion",
  CREATION: "Création",
  MODIFICATION: "Modification",
  SUPPRESSION: "Suppression",
  ACTIVATION: "Activation",
  DESACTIVATION: "Désactivation / archivage",
  CHANGEMENT_MOT_DE_PASSE: "Changement de mot de passe",
  EXPORT: "Export",
  VALIDATION: "Validation",
  ANNULATION: "Annulation",
  TRANSFORMATION: "Transformation",
  REGLEMENT: "Règlement",
};

/** "raisonSociale" → "raison sociale" ; "delaiPaiementJours" → "delai paiement jours". */
export function libelleChamp(cle: string): string {
  return cle.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
}

export function valeurLisible(v: unknown): string {
  if (v === null || v === undefined || v === "") return "(vide)";
  if (typeof v === "boolean") return v ? "oui" : "non";
  if (Array.isArray(v)) return v.map(valeurLisible).join(", ");
  if (typeof v === "object") {
    return Object.entries(v as Record<string, unknown>)
      .filter(([, x]) => x !== undefined && x !== null && x !== "")
      .map(([k, x]) => `${libelleChamp(k)} ${valeurLisible(x)}`)
      .join(", ") || "(vide)";
  }
  return String(v);
}

function estAvantApres(v: unknown): v is { avant: unknown; apres: unknown } {
  return !!v && typeof v === "object" && !Array.isArray(v) && "avant" in v && "apres" in v;
}

/** Transforme le détail JSON d'une ligne de journal en phrases courtes. */
export function detailsLisibles(details: unknown): string[] {
  if (details === null || details === undefined) return [];
  if (typeof details !== "object" || Array.isArray(details)) return [valeurLisible(details)];

  // Forme { avant: {...}, apres: {...} } : on ne garde que les champs modifiés.
  if (estAvantApres(details) && typeof details.apres === "object" && details.apres !== null) {
    const avant = (details.avant ?? {}) as Record<string, unknown>;
    const apres = details.apres as Record<string, unknown>;
    return Object.keys(apres)
      .filter((k) => valeurLisible(avant[k]) !== valeurLisible(apres[k]))
      .map((k) => `${libelleChamp(k)} : ${valeurLisible(avant[k])} → ${valeurLisible(apres[k])}`);
  }

  return Object.entries(details as Record<string, unknown>).flatMap(([k, v]) => {
    if (estAvantApres(v)) return [`${libelleChamp(k)} : ${valeurLisible(v.avant)} → ${valeurLisible(v.apres)}`];
    if (k === "ajoutes" || k === "retires") {
      const liste = Array.isArray(v) ? v : [];
      return liste.length ? [`${k === "ajoutes" ? "droits ajoutés" : "droits retirés"} : ${liste.join(", ")}`] : [];
    }
    return [`${libelleChamp(k)} : ${valeurLisible(v)}`];
  });
}
