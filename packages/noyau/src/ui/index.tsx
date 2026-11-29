// Composants d'interface réutilisés par tous les modules.
import { Children, Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type ButtonHTMLAttributes, type TextareaHTMLAttributes } from "react";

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
    <section className={`rounded-[26px] border border-white bg-card p-4 shadow-[0_1px_2px_rgba(38,35,58,0.04),0_10px_30px_-18px_rgba(38,35,58,0.18)] sm:p-5 2xl:p-6 ${className}`}>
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

/** Cellules d'une ligne (les fragments sont dépliés). */
function cellules(enfants: ReactNode): ReactElement[] {
  return Children.toArray(enfants).flatMap((c) =>
    isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? cellules(c.props.children) : isValidElement(c) ? [c] : [],
  );
}

/**
 * Tableau de données. Sur ordinateur : tableau classique. Sur téléphone : chaque ligne devient une fiche
 * (« Colonne : valeur ») — pas de défilement horizontal. Le nom de la colonne est ajouté à chaque cellule.
 */
export function Tableau({ entetes, children }: { entetes: string[]; children: ReactNode }) {
  const lignes = Children.map(children, (ligne) => {
    if (!isValidElement<{ children?: ReactNode }>(ligne) || ligne.type !== "tr") return ligne;
    let col = 0;
    const cells = cellules(ligne.props.children).map((td) => {
      const props = td.props as { colSpan?: number };
      const libelle = entetes[col] ?? "";
      col += props.colSpan ?? 1;
      return cloneElement(td as ReactElement<{ "data-label"?: string }>, { "data-label": props.colSpan && props.colSpan > 1 ? "" : libelle });
    });
    return cloneElement(ligne, {}, ...cells);
  });
  return (
    <div className="md:overflow-x-auto md:rounded-2xl md:border md:border-border">
      <table className="tableau-cartes min-w-full text-sm md:divide-y md:divide-border">
        <thead className="bg-muted">
          <tr>
            {entetes.map((e, i) => (
              <th key={`${e}-${i}`} className="px-2.5 py-2.5 2xl:px-3 text-left align-bottom text-[11px] font-bold uppercase leading-tight tracking-[0.08em] text-muted-foreground">
                {e}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white md:divide-y md:divide-border/70 [&>tr]:transition-colors md:[&>tr:hover]:bg-accent/40 md:[&_td.text-right]:whitespace-nowrap md:[&_td.tabular-nums]:whitespace-nowrap md:[&_td]:px-2.5 2xl:[&_td]:px-3">{lignes}</tbody>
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
