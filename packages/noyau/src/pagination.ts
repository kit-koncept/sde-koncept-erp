// Pagination commune à toutes les listes : 10 lignes par page par défaut.

export const PAR_PAGE = 10;

export type Pagination = {
  page: number;
  pages: number;
  total: number;
  parPage: number;
  skip: number;
  take: number;
  /** Numéros de la première et de la dernière ligne affichées (1-based). */
  de: number;
  a: number;
};

export function paginer(pageDemandee: unknown, total: number, parPage = PAR_PAGE): Pagination {
  const pages = Math.max(1, Math.ceil(total / parPage));
  const n = Math.floor(Number(pageDemandee));
  const page = Number.isFinite(n) ? Math.min(Math.max(1, n), pages) : 1;
  const skip = (page - 1) * parPage;
  return { page, pages, total, parPage, skip, take: parPage, de: total === 0 ? 0 : skip + 1, a: Math.min(skip + parPage, total) };
}

/** Construit l'URL d'une page en conservant les autres paramètres (filtres, période…). */
export function lienPage(base: string, params: Record<string, string | undefined>, page: number): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && k !== "page" && k !== "ok" && k !== "erreur") p.set(k, v);
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}
