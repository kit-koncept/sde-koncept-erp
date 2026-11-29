// Sélecteur de période (jour → année, dates libres) et petits éléments
// d'affichage des indicateurs. Composants serveur, sans JavaScript côté client.
import Link from "next/link";
import {
  LIBELLES_TYPE_PERIODE,
  TYPES_PERIODE,
  calculerPeriode,
  dateIso,
  decalerPeriode,
  evolution,
  parametresPeriode,
  type Periode,
} from "../periodes";

function lienBase(base: string, params: Record<string, string>): string {
  return `${base}?${new URLSearchParams(params).toString()}`;
}

export function SelecteurPeriode({
  periode,
  base,
  autres = {},
}: {
  periode: Periode;
  base: string;
  /** Autres paramètres d'URL à conserver (filtres de la page). */
  autres?: Record<string, string | undefined>;
}) {
  const garder = Object.fromEntries(Object.entries(autres).filter((e): e is [string, string] => !!e[1] && e[0] !== "page"));
  const lien = (b: string, params: Record<string, string>) => lienBase(b, { ...garder, ...params });
  const precedente = decalerPeriode(periode, -1);
  const suivante = decalerPeriode(periode, 1);
  const finIncluse = new Date(periode.fin.getTime() - 86_400_000);
  const ongletClasse = (actif: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${actif ? "bg-primary !text-white" : "text-foreground/65 hover:bg-muted"}`;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {/* Navigation : ◀ Novembre 2026 ▶ */}
      <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-sm">
        <Link href={lien(base, parametresPeriode(precedente))} className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/70 hover:bg-muted" aria-label="Période précédente">
          ‹
        </Link>
        <span className="min-w-36 px-2 text-center text-sm font-bold text-foreground">{periode.libelle}</span>
        <Link href={lien(base, parametresPeriode(suivante))} className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/70 hover:bg-muted" aria-label="Période suivante">
          ›
        </Link>
      </div>

      {/* Type de période */}
      <nav aria-label="Type de période" className="flex flex-wrap gap-0.5 rounded-full bg-white p-1 shadow-sm">
        {TYPES_PERIODE.filter((t) => t !== "personnalisee").map((t) => (
          <Link key={t} href={lien(base, { periode: t, ref: periode.reference })} className={ongletClasse(periode.type === t)}>
            {LIBELLES_TYPE_PERIODE[t]}
          </Link>
        ))}
      </nav>

      {periode.type !== "personnalisee" && (
        <Link href={lien(base, parametresPeriode(calculerPeriode(periode.type, new Date())))} className="rounded-full px-3 py-1.5 text-sm font-semibold text-accent-foreground hover:bg-white">
          Aujourd&apos;hui
        </Link>
      )}

      {/* Dates libres : repliées par défaut */}
      <details className="group relative" open={periode.type === "personnalisee"}>
        <summary className={`${ongletClasse(periode.type === "personnalisee")} cursor-pointer list-none bg-white shadow-sm [&::-webkit-details-marker]:hidden`}>Dates libres</summary>
        <form method="get" action={base} className="mt-2 flex flex-wrap items-end gap-2 rounded-2xl bg-white p-3 text-sm shadow-sm sm:absolute sm:left-0 sm:z-20 sm:w-max">
          <input type="hidden" name="periode" value="personnalisee" />
          {Object.entries(garder).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <label className="text-muted-foreground">
            Du
            <input type="date" name="du" defaultValue={dateIso(periode.debut)} required className="ml-1 rounded-xl border border-border px-2 py-1 text-foreground" />
          </label>
          <label className="text-muted-foreground">
            au
            <input type="date" name="au" defaultValue={dateIso(finIncluse)} required className="ml-1 rounded-xl border border-border px-2 py-1 text-foreground" />
          </label>
          <button type="submit" className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white">
            Afficher
          </button>
        </form>
      </details>
    </div>
  );
}

/** Chiffre clé avec, en option, l'évolution par rapport à la période précédente. */
export function Chiffre({
  libelle,
  valeur,
  precedent,
  format = (n) => n.toLocaleString("fr-FR").replace(/[  ]/g, " "),
  href,
}: {
  libelle: string;
  valeur: number;
  precedent?: number;
  format?: (n: number) => string;
  href?: string;
}) {
  const evo = precedent === undefined ? undefined : evolution(valeur, precedent);
  const contenu = (
    <>
      <div className="text-[13px] font-medium text-muted-foreground">{libelle}</div>
      <div className="mt-1 text-[22px] font-bold tracking-tight text-foreground">{format(valeur)}</div>
      {precedent !== undefined && evo !== undefined && (
        <div className="mt-0.5 text-xs text-slate-500">
          {evo === null ? (
            <>période précédente : {format(precedent)}</>
          ) : (
            <span className={evo > 0 ? "text-emerald-700" : evo < 0 ? "text-red-700" : ""}>
              {evo > 0 ? "▲" : evo < 0 ? "▼" : "="} {Math.abs(evo)} % vs période précédente ({format(precedent)})
            </span>
          )}
        </div>
      )}
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-2xl bg-muted p-4 transition hover:bg-accent">
      {contenu}
    </Link>
  ) : (
    <div className="rounded-2xl bg-muted p-4">{contenu}</div>
  );
}

/** Barre horizontale simple (répartitions : statuts, commerciaux…). */
export function Barres({ lignes, format = (n: number) => String(n) }: { lignes: { libelle: string; valeur: number; href?: string }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...lignes.map((l) => l.valeur));
  return (
    <ul className="space-y-2 text-sm">
      {lignes.map((l) => (
        <li key={l.libelle}>
          <div className="flex justify-between gap-2">
            {l.href ? (
              <Link href={l.href} className="truncate text-slate-700 hover:underline">{l.libelle}</Link>
            ) : (
              <span className="truncate text-slate-700">{l.libelle}</span>
            )}
            <span className="font-medium text-slate-900">{format(l.valeur)}</span>
          </div>
          <div className="mt-1 h-1.5 rounded bg-slate-100">
            <div className="h-1.5 rounded bg-amber-500" style={{ width: `${(l.valeur / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
