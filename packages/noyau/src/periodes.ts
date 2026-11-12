// =============================================================================
// PÉRIODES D'ANALYSE — jour, semaine, mois, trimestre, semestre, année, libre.
// Utilisées par tous les tableaux de bord et statistiques des modules.
// Calculées à l'heure du Gabon (UTC+1, sans heure d'été).
// Fonctions pures, testées.
// =============================================================================

export const TYPES_PERIODE = ["jour", "semaine", "mois", "trimestre", "semestre", "annee", "personnalisee"] as const;
export type TypePeriode = (typeof TYPES_PERIODE)[number];

export const LIBELLES_TYPE_PERIODE: Record<TypePeriode, string> = {
  jour: "Jour",
  semaine: "Semaine",
  mois: "Mois",
  trimestre: "Trimestre",
  semestre: "Semestre",
  annee: "Année",
  personnalisee: "Dates libres",
};

export type Periode = {
  type: TypePeriode;
  /** Début inclus (instant UTC correspondant à 00:00 à Libreville). */
  debut: Date;
  /** Fin exclue (00:00 à Libreville le lendemain du dernier jour). */
  fin: Date;
  libelle: string;
  /** Date de référence au format AAAA-MM-JJ (pour l'URL). */
  reference: string;
};

const DECALAGE_MS = 60 * 60 * 1000; // UTC+1
const JOUR_MS = 24 * 60 * 60 * 1000;
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Champs « heure locale du Gabon » d'un instant. */
function local(d: Date) {
  const l = new Date(d.getTime() + DECALAGE_MS);
  return { a: l.getUTCFullYear(), m: l.getUTCMonth(), j: l.getUTCDate(), jourSemaine: (l.getUTCDay() + 6) % 7 /* lundi = 0 */ };
}

/** Instant UTC de 00:00 à Libreville pour une date locale (les débordements sont gérés). */
function minuitLocal(a: number, m: number, j: number): Date {
  return new Date(Date.UTC(a, m, j) - DECALAGE_MS);
}

const deux = (n: number) => String(n).padStart(2, "0");

/** "2026-11-12" (date locale du Gabon). */
export function dateIso(d: Date): string {
  const { a, m, j } = local(d);
  return `${a}-${deux(m + 1)}-${deux(j)}`;
}

/** "12/11/2026" (date locale du Gabon). */
export function dateCourte(d: Date): string {
  const { a, m, j } = local(d);
  return `${deux(j)}/${deux(m + 1)}/${a}`;
}

/** Lit "AAAA-MM-JJ" comme minuit à Libreville ; null si invalide. */
export function lireDateIso(v: string | null | undefined): Date | null {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v ?? "");
  if (!r) return null;
  const d = minuitLocal(Number(r[1]), Number(r[2]) - 1, Number(r[3]));
  return dateIso(d) === v ? d : null; // refuse le 31/02, etc.
}

/** Calcule la période d'un type donné contenant la date de référence. */
export function calculerPeriode(type: Exclude<TypePeriode, "personnalisee">, reference: Date): Periode {
  const { a, m, j, jourSemaine } = local(reference);
  let debut: Date, fin: Date, libelle: string;
  switch (type) {
    case "jour":
      debut = minuitLocal(a, m, j);
      fin = minuitLocal(a, m, j + 1);
      libelle = dateCourte(debut);
      break;
    case "semaine":
      debut = minuitLocal(a, m, j - jourSemaine);
      fin = minuitLocal(a, m, j - jourSemaine + 7);
      libelle = `Semaine du ${dateCourte(debut)} au ${dateCourte(new Date(fin.getTime() - JOUR_MS))}`;
      break;
    case "mois":
      debut = minuitLocal(a, m, 1);
      fin = minuitLocal(a, m + 1, 1);
      libelle = `${MOIS[m][0].toUpperCase()}${MOIS[m].slice(1)} ${a}`;
      break;
    case "trimestre": {
      const t = Math.floor(m / 3);
      debut = minuitLocal(a, t * 3, 1);
      fin = minuitLocal(a, t * 3 + 3, 1);
      libelle = `${t + 1}${t === 0 ? "er" : "e"} trimestre ${a}`;
      break;
    }
    case "semestre": {
      const s = m < 6 ? 0 : 1;
      debut = minuitLocal(a, s * 6, 1);
      fin = minuitLocal(a, s * 6 + 6, 1);
      libelle = `${s === 0 ? "1er" : "2e"} semestre ${a}`;
      break;
    }
    case "annee":
      debut = minuitLocal(a, 0, 1);
      fin = minuitLocal(a + 1, 0, 1);
      libelle = `Année ${a}`;
      break;
  }
  return { type, debut, fin, libelle, reference: dateIso(reference) };
}

/** Période libre, du premier au dernier jour inclus. */
export function periodeLibre(du: Date, au: Date): Periode {
  const [a, b] = du <= au ? [du, au] : [au, du];
  const debut = lireDateIso(dateIso(a))!;
  const fin = new Date(lireDateIso(dateIso(b))!.getTime() + JOUR_MS);
  return { type: "personnalisee", debut, fin, libelle: `Du ${dateCourte(debut)} au ${dateCourte(b)}`, reference: dateIso(a) };
}

/** Même type de période, décalée de n périodes (n = -1 : précédente). */
export function decalerPeriode(p: Periode, n: number): Periode {
  if (p.type === "personnalisee") {
    const duree = p.fin.getTime() - p.debut.getTime();
    return periodeLibre(new Date(p.debut.getTime() + n * duree), new Date(p.fin.getTime() + n * duree - JOUR_MS));
  }
  const { a, m, j } = local(p.debut);
  const mois: Record<string, number> = { mois: 1, trimestre: 3, semestre: 6, annee: 12 };
  const ref =
    p.type === "jour" ? minuitLocal(a, m, j + n) : p.type === "semaine" ? minuitLocal(a, m, j + 7 * n) : minuitLocal(a, m + n * mois[p.type], 1);
  return calculerPeriode(p.type, ref);
}

/**
 * Lit la période dans l'URL : ?periode=mois&ref=2026-11-12
 * ou ?periode=personnalisee&du=2026-11-01&au=2026-11-30. Par défaut : le mois en cours.
 */
export function lirePeriode(
  sp: Record<string, string | undefined> | URLSearchParams,
  maintenant: Date = new Date(),
  parDefaut: Exclude<TypePeriode, "personnalisee"> = "mois",
): Periode {
  const get = (k: string) => (sp instanceof URLSearchParams ? sp.get(k) ?? undefined : sp[k]);
  const type = (TYPES_PERIODE as readonly string[]).includes(get("periode") ?? "") ? (get("periode") as TypePeriode) : parDefaut;
  if (type === "personnalisee") {
    const du = lireDateIso(get("du"));
    const au = lireDateIso(get("au"));
    if (du && au) return periodeLibre(du, au);
    return calculerPeriode(parDefaut, maintenant);
  }
  return calculerPeriode(type, lireDateIso(get("ref")) ?? maintenant);
}

/** Paramètres d'URL représentant une période. */
export function parametresPeriode(p: Periode): Record<string, string> {
  if (p.type === "personnalisee") {
    return { periode: p.type, du: dateIso(p.debut), au: dateIso(new Date(p.fin.getTime() - JOUR_MS)) };
  }
  return { periode: p.type, ref: p.reference };
}

/** Filtre Prisma « dans la période » pour un champ date. */
export function dansPeriode(p: Periode): { gte: Date; lt: Date } {
  return { gte: p.debut, lt: p.fin };
}

/** Évolution en % entre deux valeurs (null si la base est 0). */
export function evolution(actuel: number, precedent: number): number | null {
  if (precedent === 0) return null;
  return Math.round(((actuel - precedent) / precedent) * 100);
}
