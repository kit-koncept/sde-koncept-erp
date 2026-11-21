// Composants d'interface réutilisés par tous les modules.
import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, ButtonHTMLAttributes, TextareaHTMLAttributes } from "react";

export function EnTetePage({ titre, sousTitre, actions }: { titre: string; sousTitre?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{titre}</h1>
        {sousTitre && <p className="mt-1 text-sm text-slate-500">{sousTitre}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function Carte({ titre, children, className = "" }: { titre?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {titre && <h2 className="mb-4 text-base font-semibold text-slate-800">{titre}</h2>}
      {children}
    </section>
  );
}

type BoutonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "principal" | "secondaire" | "danger" };

export function Bouton({ variante = "principal", className = "", ...props }: BoutonProps) {
  const styles = {
    principal: "bg-amber-600 text-white hover:bg-amber-700",
    secondaire: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
  }[variante];
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

const styleChamp =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:bg-slate-100";

export function Champ({ label, aide, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; aide?: string }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input className={styleChamp} {...props} />
      {aide && <span className="mt-1 block text-xs font-normal text-slate-500">{aide}</span>}
    </label>
  );
}

export function ZoneTexte({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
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
    <label className="block text-sm font-medium text-slate-700">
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
      className={`mb-4 rounded-md px-4 py-3 text-sm ${erreur ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}
    >
      {erreur ?? ok}
    </div>
  );
}

export function Badge({ children, couleur = "gris" }: { children: ReactNode; couleur?: "gris" | "vert" | "rouge" | "ambre" }) {
  const styles = {
    gris: "bg-slate-100 text-slate-700",
    vert: "bg-emerald-100 text-emerald-800",
    rouge: "bg-red-100 text-red-800",
    ambre: "bg-amber-100 text-amber-800",
  }[couleur];
  return <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ${styles}`}>{children}</span>;
}

export function Tableau({ entetes, children }: { entetes: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {entetes.map((e) => (
              <th key={e} className="px-3 py-2 text-left font-medium text-slate-600">
                {e}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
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
  const bouton = "inline-flex items-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50";
  const inactif = "inline-flex items-center rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-300";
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
