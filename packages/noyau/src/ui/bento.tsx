// Briques « bento » pour les tableaux de bord : carte, tuile de chiffre clé, liste avec barres.
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "./shadcn/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "./shadcn/card";
import { cn } from "./shadcn/utils";
import { Icone, type NomIcone } from "./icones";
import { MiniCourbe } from "./graphiques";

export { cn };

/** Carte de tableau de bord : titre, sous-titre, action (lien « Voir tout », sélecteur…). */
export function CarteBento({ titre, description, action, lien, children, className }: { titre: string; description?: string; action?: ReactNode; lien?: { href: string; libelle?: string }; children: ReactNode; className?: string }) {
  return (
    <Card className={cn("h-full", className)}>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{titre}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {(action || lien) && (
          <CardAction>
            {action ?? (
              <Link href={lien!.href} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground transition hover:bg-muted">
                {lien!.libelle ?? "Voir tout"} <Icone nom="fleche" className="h-3.5 w-3.5" />
              </Link>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex-1">{children}</CardContent>
    </Card>
  );
}

/** Badge de variation : +12,5 % (vert) / -3 % (rouge). */
export function Variation({ valeur, inverse = false }: { valeur: number | null; inverse?: boolean }) {
  if (valeur === null) return <Badge variant="neutre">—</Badge>;
  const bon = inverse ? valeur <= 0 : valeur >= 0;
  return (
    <Badge variant={valeur === 0 ? "neutre" : bon ? "hausse" : "baisse"}>
      {valeur > 0 ? "▲" : valeur < 0 ? "▼" : ""} {new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(Math.abs(valeur))} %
    </Badge>
  );
}

/** Tuile de chiffre clé (style bento). `sombre` = tuile mise en avant. */
export function TuileKpi({
  libelle,
  valeur,
  icone,
  variation,
  comparaison = "vs période précédente",
  inverse,
  courbe,
  sombre,
  href,
  detail,
}: {
  libelle: string;
  valeur: string;
  icone: NomIcone;
  variation?: number | null;
  comparaison?: string;
  /** Une hausse est mauvaise (dettes, retards…) */
  inverse?: boolean;
  courbe?: number[];
  sombre?: boolean;
  href?: string;
  detail?: ReactNode;
}) {
  const contenu = (
    <div
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-[26px] p-5 transition",
        sombre ? "bg-primary text-white shadow-[0_18px_40px_-18px_rgba(38,35,58,0.75)]" : "border border-white bg-card shadow-[0_1px_2px_rgba(38,35,58,0.04),0_10px_30px_-18px_rgba(38,35,58,0.18)]",
        href && "hover:-translate-y-0.5",
      )}
    >
      <div className={cn("pointer-events-none absolute inset-y-0 right-0 w-1/2 motif-points", sombre ? "opacity-25 invert" : "opacity-70")} />
      {sombre && <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-lavande/40 blur-2xl" />}
      <div className="relative flex items-start justify-between gap-2">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", sombre ? "bg-citron text-primary" : "bg-accent text-accent-foreground")}>
          <Icone nom={icone} className="h-5 w-5" />
        </span>
        {variation !== undefined && variation !== null && <Variation valeur={variation} inverse={inverse} />}
      </div>
      <div className={cn("relative mt-4 text-sm font-medium", sombre ? "text-white/70" : "text-muted-foreground")}>{libelle}</div>
      <div className="relative mt-0.5 text-[26px] font-bold leading-tight tracking-tight tabular-nums">{valeur}</div>
      {variation !== undefined && variation !== null && <div className={cn("relative mt-0.5 text-xs", sombre ? "text-white/55" : "text-muted-foreground")}>{comparaison}</div>}
      {detail && <div className={cn("relative mt-1 text-xs", sombre ? "text-white/70" : "text-muted-foreground")}>{detail}</div>}
      {courbe && courbe.length > 1 && (
        <div className="relative -mx-1 mt-auto pt-3">
          <MiniCourbe valeurs={courbe} couleur={sombre ? "#d3f26a" : "#9896d6"} hauteur={48} />
        </div>
      )}
    </div>
  );
  return href ? (
    <Link href={href} className="block h-full">
      {contenu}
    </Link>
  ) : (
    contenu
  );
}

/** Liste classée avec barre de progression (top clients, chantiers, comptes…). */
export function ListeBarres({ lignes, vide = "Aucune donnée." }: { lignes: { libelle: string; valeur: string; pourcent: number; detail?: string; href?: string; couleur?: string; initiales?: string }[]; vide?: string }) {
  if (!lignes.length) return <p className="text-sm text-muted-foreground">{vide}</p>;
  return (
    <ul className="space-y-3.5">
      {lignes.map((l) => {
        const libelle = l.href ? (
          <Link href={l.href} className="truncate font-medium text-foreground hover:text-primary-strong">
            {l.libelle}
          </Link>
        ) : (
          <span className="truncate font-medium text-foreground">{l.libelle}</span>
        );
        return (
          <li key={l.libelle + (l.href ?? "")} className="flex items-center gap-3 text-sm">
            {l.initiales && <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">{l.initiales}</span>}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                {libelle}
                <span className="shrink-0 font-semibold tabular-nums text-foreground">{l.valeur}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, l.pourcent))}%`, background: l.couleur ?? "var(--primary)" }} />
              </div>
              {l.detail && <div className="mt-1 text-xs text-muted-foreground">{l.detail}</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Initiales d'un nom (avatars). */
export const initiales = (nom: string) =>
  nom
    .replace(/[^\p{L}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0]!.toUpperCase())
    .join("");
