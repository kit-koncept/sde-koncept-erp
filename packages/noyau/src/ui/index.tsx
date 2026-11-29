// Composants d'interface réutilisés par tous les modules.
import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, ButtonHTMLAttributes, TextareaHTMLAttributes } from "react";

export function EnTetePage({ titre, sousTitre, actions }: { titre: string; sousTitre?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-foreground sm:text-[30px]">{titre}</h1>
        {sousTitre && <p className="mt-1 text-sm text-muted-foreground">{sousTitre}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Carte({ titre, children, className = "" }: { titre?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[26px] border border-white bg-card p-4 shadow-[0_1px_2px_rgba(38,35,58,0.04),0_10px_30px_-18px_rgba(38,35,58,0.18)] sm:p-6 ${className}`}>
      {titre && <h2 className="mb-4 text-base font-bold tracking-tight text-foreground">{titre}</h2>}
      {children}
    </section>
  );
}

type BoutonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "principal" | "secondaire" | "danger" };

export function Bouton({ variante = "principal", className = "", ...props }: BoutonProps) {
  const styles = {
    principal: "bg-primary text-white shadow-[0_8px_18px_-10px_rgba(38,35,58,0.9)] hover:bg-primary/90 focus-visible:ring-lavande",
    secondaire: "border border-border bg-white text-foreground shadow-sm hover:bg-muted focus-visible:ring-lavande",
    danger: "bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-500",
  }[variante];
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

const styleChamp =
  "mt-1.5 block w-full rounded-2xl border border-border bg-white px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus:border-lavande focus:outline-none focus:ring-4 focus:ring-lavande/20 disabled:bg-muted";

export function Champ({ label, aide, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; aide?: string }) {
  return (
    <label className="block text-[13px] font-semibold text-foreground/80">
      {label}
      <input className={styleChamp} {...props} />
      {aide && <span className="mt-1 block text-xs font-normal text-slate-500">{aide}</span>}
    </label>
  );
}

export function ZoneTexte({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block text-[13px] font-semibold text-foreground/80">
      {label}
      <textarea className={styleChamp} rows={3} {...props} />
    </label>
  );
}

export function Liste({
  label,
  options,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: { valeur: string; libelle: string }[] }) {
  return (
    <label className="block text-[13px] font-semibold text-foreground/80">
      {label}
      <select className={styleChamp} {...props}>
        {options.map((o) => (
          <option key={o.valeur} value={o.valeur}>
            {o.libelle}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Bandeau de message lu dans l'URL (?ok=… ou ?erreur=…). */
export function Message({ ok, erreur }: { ok?: string; erreur?: string }) {
  if (!ok && !erreur) return null;
  return (
    <div
      role={erreur ? "alert" : "status"}
      className={`mb-4 rounded-2xl border px-4 py-3 text-sm font-medium ${erreur ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}
    >
      {erreur ?? ok}
    </div>
  );
}

export function Badge({ children, couleur = "gris" }: { children: ReactNode; couleur?: "gris" | "vert" | "rouge" | "ambre" }) {
  const styles = {
    gris: "bg-muted text-foreground/70 ring-foreground/10",
    vert: "bg-citron/60 text-[#3b4a10] ring-[#9bbf2a]/30",
    rouge: "bg-red-50 text-red-700 ring-red-600/20",
    ambre: "bg-amber-50 text-amber-800 ring-amber-600/25",
  }[couleur];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles}`}>{children}</span>;
}

export function Tableau({ entetes, children }: { entetes: string[]; children: ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0 sm:rounded-2xl sm:border sm:border-border">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-muted">
          <tr>
            {entetes.map((e) => (
              <th key={e} className="whitespace-nowrap px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                {e}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70 bg-white [&>tr]:transition-colors [&>tr:hover]:bg-accent/40 [&_td]:whitespace-nowrap">{children}</tbody>
      </table>
    </div>
  );
}

/** Barre de navigation entre pages : « 1–10 sur 23 », Précédent / Suivant. */
export function BarrePagination({
  page,
  pages,
  total,
  de,
  a,
  lien,
}: {
  page: number;
  pages: number;
  total: number;
  de: number;
  a: number;
  lien: (page: number) => string;
}) {
  const bouton = "inline-flex items-center rounded-full border border-border bg-white px-4 py-1.5 text-sm font-semibold text-foreground shadow-sm hover:bg-muted";
  const inactif = "inline-flex items-center rounded-full border border-border/60 px-4 py-1.5 text-sm text-muted-foreground/50";
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
      <span className="text-slate-500">
        {total === 0 ? "Aucune ligne" : `${de}–${a} sur ${total}`}
        {pages > 1 && ` · page ${page} / ${pages}`}
      </span>
      <span className="flex gap-2">
        {page > 1 ? (
          <a href={lien(page - 1)} className={bouton} rel="prev">
            ◀ Précédent
          </a>
        ) : (
          <span className={inactif} aria-disabled>
            ◀ Précédent
          </span>
        )}
        {page < pages ? (
          <a href={lien(page + 1)} className={bouton} rel="next">
            Suivant ▶
          </a>
        ) : (
          <span className={inactif} aria-disabled>
            Suivant ▶
          </span>
        )}
      </span>
    </nav>
  );
}
