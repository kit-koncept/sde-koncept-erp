// Mise en forme des numéros de documents (fonction pure, testée).

export type ParamsFormat = {
  format: string; // ex. "{PREFIXE}-{AAAA}-{NUM}"
  prefixe: string;
  annee: number;
  numero: number;
  longueurNumero: number;
};

/**
 * Jetons disponibles : {PREFIXE}, {AAAA} (année sur 4 chiffres),
 * {AA} (année sur 2 chiffres), {NUM} (numéro complété par des zéros).
 */
export function formaterNumero(p: ParamsFormat): string {
  const num = String(p.numero).padStart(p.longueurNumero, "0");
  return p.format
    .replaceAll("{PREFIXE}", p.prefixe)
    .replaceAll("{AAAA}", String(p.annee))
    .replaceAll("{AA}", String(p.annee).slice(-2))
    .replaceAll("{NUM}", num);
}
