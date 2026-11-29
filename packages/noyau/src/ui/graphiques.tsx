"use client";
// Graphiques (Recharts, dans l'esprit des « Charts » de shadcn/ui) : aires, barres, anneau, mini-courbe.
// Les données arrivent déjà calculées depuis le serveur ; les montants sont en FCFA entiers.

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact, formatFCFA } from "../money";

export type Serie = { cle: string; libelle: string; couleur: string };
type Point = { libelle: string } & Record<string, number | string>;
type Format = "fcfa" | "nombre";

const formater = (v: number, f: Format) => (f === "fcfa" ? formatFCFA(v) : new Intl.NumberFormat("fr-FR").format(v));

function Infobulle({ active, payload, label, series, format }: { active?: boolean; payload?: { dataKey?: string | number; value?: number }[]; label?: string; series: Serie[]; format: Format }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <div className="mb-1 font-semibold text-foreground">{label}</div>
      {payload.map((p) => {
        const s = series.find((x) => x.cle === p.dataKey);
        return (
          <div key={String(p.dataKey)} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: s?.couleur }} />
            <span className="text-muted-foreground">{s?.libelle}</span>
            <span className="ml-auto pl-3 font-medium tabular-nums text-foreground">{formater(Number(p.value ?? 0), format)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Legende({ series }: { series: Serie[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {series.map((s) => (
        <span key={s.cle} className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.couleur }} />
          {s.libelle}
        </span>
      ))}
    </div>
  );
}

const axe = { tickLine: false, axisLine: false, tick: { fontSize: 11, fill: "#94a3b8" } } as const;

/** Courbes en aires (évolution sur plusieurs mois). */
export function GraphiqueAires({ donnees, series, format = "fcfa", hauteur = 260 }: { donnees: Point[]; series: Serie[]; format?: Format; hauteur?: number }) {
  return (
    <div style={{ height: hauteur }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={donnees} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.cle} id={`deg-${s.cle}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.couleur} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.couleur} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e2e8f0" />
          <XAxis dataKey="libelle" {...axe} tickMargin={8} />
          <YAxis {...axe} width={56} tickFormatter={(v: number) => (format === "fcfa" ? formatCompact(v) : String(v))} />
          <Tooltip cursor={{ stroke: "#cbd5e1", strokeDasharray: "4 4" }} content={<Infobulle series={series} format={format} />} />
          {series.map((s) => (
            <Area key={s.cle} type="monotone" dataKey={s.cle} stroke={s.couleur} strokeWidth={2.5} fill={`url(#deg-${s.cle})`} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Barres groupées arrondies (comparaison par mois ou par catégorie). */
export function GraphiqueBarres({ donnees, series, format = "fcfa", hauteur = 260 }: { donnees: Point[]; series: Serie[]; format?: Format; hauteur?: number }) {
  return (
    <div style={{ height: hauteur }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={donnees} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barGap={6}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e2e8f0" />
          <XAxis dataKey="libelle" {...axe} tickMargin={8} />
          <YAxis {...axe} width={56} tickFormatter={(v: number) => (format === "fcfa" ? formatCompact(v) : String(v))} />
          <Tooltip cursor={{ fill: "rgba(148,163,184,0.12)", radius: 8 }} content={<Infobulle series={series} format={format} />} />
          {series.map((s) => (
            <Bar key={s.cle} dataKey={s.cle} fill={s.couleur} radius={[8, 8, 8, 8]} maxBarSize={18} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Anneau avec total au centre et légende chiffrée. */
export function Anneau({ donnees, centre, format = "fcfa" }: { donnees: { libelle: string; valeur: number; couleur: string }[]; centre: { valeur: string; libelle: string }; format?: Format }) {
  const total = donnees.reduce((s, d) => s + d.valeur, 0);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={donnees.length ? donnees : [{ libelle: "—", valeur: 1, couleur: "#e2e8f0" }]} dataKey="valeur" nameKey="libelle" innerRadius="68%" outerRadius="100%" paddingAngle={donnees.length > 1 ? 2 : 0} cornerRadius={6} stroke="none">
              {(donnees.length ? donnees : [{ couleur: "#e2e8f0" }]).map((d, i) => (
                <Cell key={i} fill={d.couleur} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-bold tracking-tight text-foreground">{centre.valeur}</span>
          <span className="text-[11px] text-muted-foreground">{centre.libelle}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
        {donnees.map((d) => (
          <li key={d.libelle} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.couleur }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{d.libelle}</span>
            <span className="font-medium tabular-nums text-foreground">{format === "fcfa" ? formatCompact(d.valeur) : d.valeur}</span>
            <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{total ? Math.round((d.valeur / total) * 100) : 0} %</span>
          </li>
        ))}
        {donnees.length === 0 && <li className="text-muted-foreground">Aucune donnée sur la période.</li>}
      </ul>
    </div>
  );
}

/** Mini-courbe pour les tuiles de chiffres clés. */
export function MiniCourbe({ valeurs, couleur = "#f97316", hauteur = 44 }: { valeurs: number[]; couleur?: string; hauteur?: number }) {
  const donnees = valeurs.map((v, i) => ({ i, v }));
  const id = `mini-${couleur.replace("#", "")}`;
  return (
    <div style={{ height: hauteur }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={donnees} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={couleur} stopOpacity={0.4} />
              <stop offset="100%" stopColor={couleur} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={couleur} strokeWidth={2} fill={`url(#${id})`} dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
