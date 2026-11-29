// Dates à l'heure du Gabon (Africa/Libreville, UTC+1, sans heure d'été).
const FUSEAU = "Africa/Libreville";
export const DECALAGE_GABON = "+01:00";

const fmtDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeZone: FUSEAU });
const fmtDateLongue = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: FUSEAU });
const fmtDateHeure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: FUSEAU });
const fmtIso = new Intl.DateTimeFormat("sv-SE", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

/** 21/11/2026 */
export const date = (d: Date | null | undefined) => (d ? fmtDate.format(d) : "—");
/** 21 novembre 2026 */
export const dateLongue = (d: Date | null | undefined) => (d ? fmtDateLongue.format(d) : "—");
/** 21/11/2026 19:30 */
export const dateHeure = (d: Date | null | undefined) => (d ? fmtDateHeure.format(d) : "—");

/** Valeur pour <input type="datetime-local"> (heure du Gabon). */
export function valeurDateHeure(d: Date): string {
  return fmtIso.format(d).replace(" ", "T").slice(0, 16);
}

/** Valeur pour <input type="date"> (heure du Gabon). */
export function valeurDate(d: Date | null | undefined): string {
  return d ? valeurDateHeure(d).slice(0, 10) : "";
}

/** Lit une date saisie ("2026-11-21" ou "2026-11-21T09:30"), interprétée à l'heure du Gabon. */
export function dateSaisie(v: string): Date {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return new Date(`${v}:00${DECALAGE_GABON}`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(`${v}T00:00:00${DECALAGE_GABON}`);
  return new Date(v);
}

/** Date saisie ou null si vide / invalide. */
export function dateSaisieOuNull(v: unknown): Date | null {
  if (typeof v !== "string" || v.trim() === "") return null;
  const d = dateSaisie(v.trim());
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Début de la journée (Libreville) contenant d. */
export function debutDeJournee(d = new Date()): Date {
  return new Date(`${valeurDate(d)}T00:00:00${DECALAGE_GABON}`);
}

/** Fin de la journée (Libreville) contenant d. */
export function finDeJournee(d = new Date()): Date {
  return new Date(`${valeurDate(d)}T23:59:59${DECALAGE_GABON}`);
}

/** Ajoute n jours. */
export function ajouterJours(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 86_400_000);
}

/** Nombre de jours entiers entre deux dates (b − a), à l'heure du Gabon. */
export function joursEntre(a: Date, b: Date): number {
  return Math.round((debutDeJournee(b).getTime() - debutDeJournee(a).getTime()) / 86_400_000);
}
