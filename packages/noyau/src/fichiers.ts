// Contrôle des fichiers envoyés (justificatifs, photos, documents de chantier).
// Les fichiers sont stockés en base (Bytes) : pas de dossier à sauvegarder à part.

export const TYPES_IMAGES = ["image/png", "image/jpeg", "image/webp"] as const;
export const TYPES_DOCUMENTS = [
  ...TYPES_IMAGES,
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.ms-excel",
  "text/plain",
] as const;

/** 4 Mo : Vercel refuse les envois de plus de 4,5 Mo (fichiers + champs du formulaire). */
export const TAILLE_MAX_FICHIER = 4 * 1024 * 1024; // 4 Mo

export type FichierLu = { nom: string; type: string; taille: number; contenu: Buffer };

/**
 * Vérifie un fichier de formulaire. Renvoie le fichier lu, null si aucun fichier,
 * ou un code d'erreur ("fichier-format", "fichier-taille").
 */
export async function lireFichier(
  valeur: FormDataEntryValue | null,
  types: readonly string[] = TYPES_DOCUMENTS,
  tailleMax = TAILLE_MAX_FICHIER,
): Promise<FichierLu | null | "fichier-format" | "fichier-taille"> {
  if (!valeur || typeof valeur === "string" || valeur.size === 0) return null;
  if (!types.includes(valeur.type)) return "fichier-format";
  if (valeur.size > tailleMax) return "fichier-taille";
  return {
    nom: (valeur.name || "fichier").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 200),
    type: valeur.type,
    taille: valeur.size,
    contenu: Buffer.from(await valeur.arrayBuffer()),
  };
}

/** Réponse HTTP pour télécharger / afficher un fichier stocké. */
export function reponseFichier(f: { nom: string; type: string; contenu: Uint8Array }, telecharger = false): Response {
  return new Response(new Uint8Array(f.contenu), {
    headers: {
      "Content-Type": f.type,
      "Content-Disposition": `${telecharger ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(f.nom)}`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Taille lisible : 1,2 Mo, 350 ko. */
export function tailleLisible(octets: number): string {
  if (octets >= 1024 * 1024) return `${(octets / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
  return `${Math.max(1, Math.round(octets / 1024))} ko`;
}
