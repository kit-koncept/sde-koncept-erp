// Montants en Franc CFA (XAF) : entiers, sans centimes.

/** Arrondi à l'unité FCFA la plus proche (0,5 arrondi vers le haut). */
export function arrondiFCFA(montant: number): number {
  if (!Number.isFinite(montant)) throw new Error(`Montant invalide : ${montant}`);
  return Math.sign(montant) * Math.round(Math.abs(montant));
}

const FORMAT = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 1234567 → "1 234 567 FCFA" (séparateur de milliers = espace classique). */
export function formatFCFA(montant: number, avecDevise = true): string {
  const texte = FORMAT.format(arrondiFCFA(montant)).replace(/[  ]/g, " ");
  return avecDevise ? `${texte} FCFA` : texte;
}

/** Applique un taux en % à une base et arrondit au FCFA. */
export function appliquerTaux(base: number, tauxPourcent: number): number {
  return arrondiFCFA((base * tauxPourcent) / 100);
}

/** Montant compact pour les graphiques : 1 250 000 → "1,3 M", 45 000 → "45 k". */
export function formatCompact(montant: number): string {
  const a = Math.abs(montant);
  const signe = montant < 0 ? "-" : "";
  const f = (v: number, u: string) => `${signe}${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} ${u}`;
  if (a >= 1_000_000_000) return f(a / 1_000_000_000, "Md");
  if (a >= 1_000_000) return f(a / 1_000_000, "M");
  if (a >= 1_000) return f(a / 1_000, "k");
  return `${signe}${a}`;
}

/** Variation en % entre deux valeurs (null si la référence est nulle). */
export function variation(valeur: number, reference: number): number | null {
  if (!reference) return null;
  return Math.round(((valeur - reference) / Math.abs(reference)) * 1000) / 10;
}
