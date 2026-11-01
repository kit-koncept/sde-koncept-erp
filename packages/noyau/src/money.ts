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
