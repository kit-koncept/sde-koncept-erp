"use client";
// Réduction automatique des photos avant l'envoi, pour tous les formulaires de l'application.
// En ligne (Vercel), un envoi ne peut pas dépasser 4,5 Mo : une photo de téléphone (3 à 8 Mo)
// est ramenée à 2 000 px de côté en JPEG (≈ 300 à 800 Ko), sans action de l'utilisateur.
// Si l'envoi reste trop lourd (ex. gros PDF), le formulaire est bloqué avec un message clair.
import { useEffect } from "react";

const LIMITE_ENVOI = 4 * 1024 * 1024; // marge sous les 4,5 Mo de Vercel (champs du formulaire compris)
const SEUIL_REDUCTION = 1024 * 1024; // on ne touche pas aux images de moins de 1 Mo
const COTE_MAX = 2000;
const TYPES_IMAGES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

async function reduire(f: File): Promise<File> {
  if (!TYPES_IMAGES.includes(f.type) || f.size <= SEUIL_REDUCTION) return f;
  try {
    const image = await createImageBitmap(f);
    const echelle = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
    const toile = document.createElement("canvas");
    toile.width = Math.round(image.width * echelle);
    toile.height = Math.round(image.height * echelle);
    const ctx = toile.getContext("2d");
    if (!ctx) return f;
    ctx.fillStyle = "#fff"; // fond blanc pour les PNG transparents
    ctx.fillRect(0, 0, toile.width, toile.height);
    ctx.drawImage(image, 0, 0, toile.width, toile.height);
    image.close();
    const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.82));
    if (!blob || blob.size >= f.size) return f;
    const nom = f.name.replace(/\.(png|webp|heic|heif|jpe?g)$/i, "") + ".jpg";
    return new File([blob], nom, { type: "image/jpeg", lastModified: f.lastModified });
  } catch {
    return f; // format non lisible par le navigateur (ex. HEIC sur ordinateur) : envoyé tel quel
  }
}

const enCours = new WeakSet<HTMLInputElement>();

function tailleEnvoi(form: HTMLFormElement): number {
  let total = 0;
  form.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((i) => {
    for (const f of Array.from(i.files ?? [])) total += f.size;
  });
  return total;
}

function signaler(champ: HTMLInputElement | null, texte: string) {
  if (!champ) return;
  champ.setCustomValidity(texte);
  champ.reportValidity();
}

export function ReductionPhotos() {
  useEffect(() => {
    const auChangement = async (e: Event) => {
      const champ = e.target;
      if (!(champ instanceof HTMLInputElement) || champ.type !== "file" || !champ.files?.length || enCours.has(champ)) return;
      champ.setCustomValidity("");
      const origine = Array.from(champ.files);
      if (!origine.some((f) => TYPES_IMAGES.includes(f.type) && f.size > SEUIL_REDUCTION)) return;
      enCours.add(champ);
      champ.form?.querySelectorAll<HTMLButtonElement>('button[type="submit"]').forEach((b) => (b.disabled = true));
      try {
        const reduits = await Promise.all(origine.map(reduire));
        const dt = new DataTransfer();
        reduits.forEach((f) => dt.items.add(f));
        champ.files = dt.files;
      } finally {
        enCours.delete(champ);
        champ.form?.querySelectorAll<HTMLButtonElement>('button[type="submit"]').forEach((b) => (b.disabled = false));
      }
    };
    const aLEnvoi = (e: Event) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (tailleEnvoi(form) > LIMITE_ENVOI) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const champ = form.querySelector<HTMLInputElement>('input[type="file"]');
        signaler(champ, "Fichiers trop lourds : 4 Mo maximum par envoi. Envoyez-les en plusieurs fois ou réduisez le PDF.");
      }
    };
    document.addEventListener("change", auChangement, true);
    document.addEventListener("submit", aLEnvoi, true);
    return () => {
      document.removeEventListener("change", auChangement, true);
      document.removeEventListener("submit", aLEnvoi, true);
    };
  }, []);
  return null;
}
