"use client";
// Coque de l'application (style « bento ») :
//   - rail d'icônes à gauche : un bouton par espace (Pilotage, Commercial, Finance…) ;
//   - panneau de l'espace choisi : ses modules et leurs pages (sous-sections repliables) ;
//   - barre du haut : fil d'Ariane, agenda, menu de l'utilisateur ;
//   - onglets en pastilles des pages du module ouvert, puis le contenu dans un cadre arrondi ;
//   - sur téléphone : tout le menu dans un tiroir.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Icone, type NomIcone } from "./icones";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./shadcn/dropdown-menu";
import { cn } from "./shadcn/utils";

export type LienNav = { libelle: string; href: string };
export type EntreeNav = { id: string; nom: string; icone: NomIcone; aVenir?: boolean; liens: LienNav[] };
export type EspaceNav = { id: string; nom: string; icone?: NomIcone; entrees: EntreeNav[] };

type Props = {
  espaces: EspaceNav[];
  societe: { nom: string; logo?: string | null };
  utilisateur: { nom: string; role: string };
  deconnexion: () => Promise<void>;
  /** Lien de l'agenda (cloche), si le module est installé et autorisé */
  agenda?: string | null;
  children: ReactNode;
};

type Actif = { espace: EspaceNav; entree: EntreeNav; lien: LienNav };

/** Lien actif : celui dont l'adresse correspond le plus précisément à la page ouverte. */
function lienActif(espaces: EspaceNav[], chemin: string): Actif | null {
  let meilleur: Actif | null = null;
  for (const espace of espaces)
    for (const entree of espace.entrees)
      for (const lien of entree.liens) {
        const correspond = chemin === lien.href || (lien.href !== "/" && chemin.startsWith(`${lien.href}/`));
        if (correspond && (!meilleur || lien.href.length > meilleur.lien.href.length)) meilleur = { espace, entree, lien };
      }
  return meilleur;
}

const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0]?.toUpperCase())
    .join("");

function Logo({ societe, petit }: { societe: Props["societe"]; petit?: boolean }) {
  return societe.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={societe.logo} alt="" className={cn("rounded-2xl bg-white object-contain p-1 shadow-sm", petit ? "h-11 w-11" : "h-10 w-10")} />
  ) : (
    <div className={cn("flex items-center justify-center rounded-2xl bg-primary font-bold text-citron shadow-sm", petit ? "h-11 w-11" : "h-10 w-10")}>SK</div>
  );
}

/** Liste des modules d'un ou plusieurs espaces, avec leurs pages repliables. */
function ListeModules({ espaces, actif, titres }: { espaces: EspaceNav[]; actif: Actif | null; titres: boolean }) {
  const [ouverts, setOuverts] = useState<Set<string>>(() => new Set(actif ? [actif.entree.id] : []));
  useEffect(() => {
    if (actif) setOuverts((o) => (o.has(actif.entree.id) ? o : new Set(o).add(actif.entree.id)));
  }, [actif]);
  const basculer = (id: string) =>
    setOuverts((o) => {
      const n = new Set(o);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <>
      {espaces.map((espace) => (
        <div key={espace.id} className="mb-4">
          {titres && <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{espace.nom}</div>}
          <ul className="space-y-1">
            {espace.entrees.map((entree) => {
              const contientActif = actif?.entree.id === entree.id;
              const ouvert = ouverts.has(entree.id) || (entree as EntreeNav & { force?: boolean }).force;
              const classe = cn(
                "group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] font-semibold transition",
                contientActif ? "bg-white text-foreground shadow-[0_2px_10px_-4px_rgba(38,35,58,0.25)]" : "text-foreground/75 hover:bg-white/70 hover:text-foreground",
              );
              const icone = (
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition", contientActif ? "bg-primary text-citron" : "bg-white/80 text-foreground/60 group-hover:text-foreground")}>
                  <Icone nom={entree.icone} className="h-[17px] w-[17px]" />
                </span>
              );
              if (entree.aVenir)
                return (
                  <li key={entree.id}>
                    <span className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] text-muted-foreground/70">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/50">
                        <Icone nom={entree.icone} className="h-[17px] w-[17px]" />
                      </span>
                      <span className="flex-1 truncate">{entree.nom}</span>
                      <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-semibold uppercase">Bientôt</span>
                    </span>
                  </li>
                );
              if ((entree as EntreeNav & { direct?: boolean }).direct ?? entree.liens.length === 1)
                return (
                  <li key={entree.id}>
                    <Link href={entree.liens[0].href} className={classe} aria-current={contientActif ? "page" : undefined}>
                      {icone}
                      <span className="flex-1 truncate">{entree.nom}</span>
                    </Link>
                  </li>
                );
              return (
                <li key={entree.id}>
                  <button type="button" onClick={() => basculer(entree.id)} aria-expanded={!!ouvert} className={classe}>
                    {icone}
                    <span className="flex-1 truncate text-left">{entree.nom}</span>
                    <Icone nom="chevron" className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", ouvert && "rotate-90")} />
                  </button>
                  {ouvert && (
                    <ul className="mb-1 ml-7 mt-1 space-y-0.5 border-l-2 border-white pl-3">
                      {entree.liens.map((l) => {
                        const estActif = actif?.lien.href === l.href;
                        return (
                          <li key={l.href}>
                            <Link
                              href={l.href}
                              aria-current={estActif ? "page" : undefined}
                              className={cn("block rounded-xl px-3 py-1.5 text-[13.5px] font-medium transition", estActif ? "bg-primary text-white" : "text-foreground/65 hover:bg-white/70 hover:text-foreground")}
                            >
                              {l.libelle}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}

/** Champ de recherche dans le menu : filtre les modules et les pages de tous les espaces. */
function filtrer(espaces: EspaceNav[], filtre: string): EspaceNav[] {
  const r = filtre.trim().toLowerCase();
  if (!r) return espaces;
  return espaces
    .map((e) => ({
      ...e,
      entrees: e.entrees
        .map((en) => ({ ...en, direct: en.liens.length === 1, force: true, liens: en.nom.toLowerCase().includes(r) ? en.liens : en.liens.filter((l) => l.libelle.toLowerCase().includes(r)) }))
        .filter((en) => en.liens.length > 0),
    }))
    .filter((e) => e.entrees.length > 0);
}

function Recherche({ valeur, changer }: { valeur: string; changer: (v: string) => void }) {
  return (
    <label className="relative mb-4 block">
      <span className="sr-only">Rechercher dans le menu</span>
      <Icone nom="recherche" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={valeur}
        onChange={(e) => changer(e.target.value)}
        placeholder="Rechercher une page…"
        className="w-full rounded-2xl border border-white bg-white/80 py-2.5 pl-10 pr-3 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-lavande/50"
      />
    </label>
  );
}

function MenuUtilisateur({ utilisateur, deconnexion, compact }: Pick<Props, "utilisateur" | "deconnexion"> & { compact?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("flex items-center gap-2.5 rounded-full bg-white py-1 pl-1 shadow-sm outline-none ring-lavande/50 transition hover:shadow focus-visible:ring-2", compact ? "pr-1" : "pr-1 sm:pr-4")}>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavande text-xs font-bold text-white">{initiales(utilisateur.nom)}</span>
        {!compact && (
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-semibold text-foreground">{utilisateur.nom}</span>
            <span className="block text-xs text-muted-foreground">{utilisateur.role}</span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <div className="font-semibold text-foreground">{utilisateur.nom}</div>
          <div className="text-xs text-muted-foreground">{utilisateur.role}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/mon-compte">
            <Icone nom="utilisateur" /> Mon compte
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" asChild>
          <button type="button" className="w-full" onClick={() => void deconnexion()}>
            <Icone nom="deconnexion" /> Déconnexion
          </button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const ICONES_ESPACES: Record<string, NomIcone> = { pilotage: "tableau", commercial: "tiers", logistique: "stock", finance: "tresorerie", chantiers: "chantier", administration: "administration" };

export function Coque({ espaces, societe, utilisateur, deconnexion, agenda, children }: Props) {
  const chemin = usePathname();
  const actif = useMemo(() => lienActif(espaces, chemin), [espaces, chemin]);
  const [espaceChoisi, setEspaceChoisi] = useState<string>(actif?.espace.id ?? espaces[0]?.id ?? "");
  const [tiroir, setTiroir] = useState(false);
  const [filtre, setFiltre] = useState("");

  // À chaque changement de page : le panneau suit l'espace de la page, le tiroir se ferme.
  useEffect(() => {
    if (actif) setEspaceChoisi(actif.espace.id);
    setTiroir(false);
    setFiltre("");
  }, [chemin, actif]);
  useEffect(() => {
    document.body.style.overflow = tiroir ? "hidden" : "";
  }, [tiroir]);

  const espacePanneau = espaces.find((e) => e.id === espaceChoisi) ?? espaces[0];
  const resultats = filtre ? filtrer(espaces, filtre) : null;
  const onglets = actif && actif.entree.liens.length > 1 ? actif.entree.liens : null;

  return (
    <div className="min-h-screen p-0 lg:p-4 print:p-0">
      <div className="flex gap-4">
        {/* Rail d'icônes (ordinateur) */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[76px] shrink-0 flex-col items-center rounded-[30px] border border-white/80 bg-white/60 py-4 shadow-[0_8px_30px_-12px_rgba(38,35,58,0.18)] backdrop-blur lg:flex print:hidden">
          <Link href="/" title={societe.nom}>
            <Logo societe={societe} petit />
          </Link>
          <nav aria-label="Espaces" className="mt-8 flex flex-1 flex-col items-center gap-3">
            {espaces.map((e) => {
              const choisi = e.id === espacePanneau?.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  title={e.nom}
                  aria-label={e.nom}
                  aria-pressed={choisi}
                  onClick={() => {
                    setEspaceChoisi(e.id);
                    setFiltre("");
                  }}
                  className={cn("relative flex h-12 w-12 items-center justify-center rounded-2xl transition", choisi ? "bg-primary text-citron shadow-[0_8px_20px_-8px_rgba(38,35,58,0.7)]" : "bg-white text-foreground/60 hover:text-foreground hover:shadow-sm")}
                >
                  <Icone nom={e.icone ?? ICONES_ESPACES[e.id] ?? "produits"} className="h-5 w-5" />
                  {actif?.espace.id === e.id && !choisi && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-citron" />}
                </button>
              );
            })}
          </nav>
          <MenuUtilisateur utilisateur={utilisateur} deconnexion={deconnexion} compact />
        </aside>

        {/* Panneau de l'espace (ordinateur) */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col overflow-hidden rounded-[30px] border border-white/70 bg-white/40 p-4 backdrop-blur lg:flex print:hidden">
          <div className="mb-4 px-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{societe.nom}</div>
            <div className="mt-0.5 text-xl font-bold tracking-tight text-foreground">{resultats ? "Recherche" : espacePanneau?.nom}</div>
          </div>
          <Recherche valeur={filtre} changer={setFiltre} />
          <nav aria-label="Menu de l'espace" className="-mx-1 flex-1 overflow-y-auto px-1 pb-2">
            {resultats ? (
              resultats.length ? <ListeModules key={`r-${filtre}`} espaces={resultats} actif={actif} titres /> : <p className="px-3 text-sm text-muted-foreground">Aucun résultat.</p>
            ) : (
              espacePanneau && <ListeModules key={espacePanneau.id} espaces={[espacePanneau]} actif={actif} titres={false} />
            )}
          </nav>
        </aside>

        {/* Tiroir (téléphone et tablette) */}
        <div className={cn("fixed inset-0 z-50 lg:hidden print:hidden", !tiroir && "pointer-events-none")} aria-hidden={!tiroir}>
          <div className={cn("absolute inset-0 bg-primary/40 backdrop-blur-sm transition-opacity", tiroir ? "opacity-100" : "opacity-0")} onClick={() => setTiroir(false)} />
          <aside className={cn("absolute inset-y-2 left-2 flex w-[310px] max-w-[88vw] flex-col rounded-[28px] bg-cadre p-4 shadow-2xl transition-transform", tiroir ? "translate-x-0" : "-translate-x-[110%]")}>
            <div className="mb-4 flex items-center gap-3">
              <Logo societe={societe} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-foreground">{societe.nom}</div>
                <div className="text-xs text-muted-foreground">Gestion intégrée</div>
              </div>
              <button type="button" onClick={() => setTiroir(false)} className="rounded-xl bg-white p-2 text-foreground/70 shadow-sm" aria-label="Fermer le menu">
                <Icone nom="fermer" className="h-4 w-4" />
              </button>
            </div>
            <Recherche valeur={filtre} changer={setFiltre} />
            <nav aria-label="Menu principal" className="-mx-1 flex-1 overflow-y-auto px-1">
              <ListeModules key={`t-${filtre}`} espaces={resultats ?? espaces} actif={actif} titres />
            </nav>
          </aside>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 px-4 backdrop-blur lg:static lg:h-14 lg:px-1 lg:backdrop-blur-none print:hidden">
            <button type="button" onClick={() => setTiroir(true)} className="rounded-2xl bg-white p-2.5 text-foreground shadow-sm lg:hidden" aria-label="Ouvrir le menu">
              <Icone nom="menu" className="h-5 w-5" />
            </button>
            <nav aria-label="Fil d'Ariane" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
              {actif ? (
                <>
                  <span className="hidden font-medium text-muted-foreground md:inline">{actif.espace.nom}</span>
                  <Icone nom="chevron" className="hidden h-3.5 w-3.5 text-muted-foreground/60 md:inline" />
                  <span className="truncate font-semibold text-foreground">{actif.entree.nom}</span>
                </>
              ) : (
                <span className="font-semibold text-foreground">{societe.nom}</span>
              )}
            </nav>
            {agenda && (
              <Link href={agenda} title="Agenda" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground/70 shadow-sm transition hover:text-foreground">
                <Icone nom="agenda" className="h-[18px] w-[18px]" />
              </Link>
            )}
            <div className="lg:hidden">
              <MenuUtilisateur utilisateur={utilisateur} deconnexion={deconnexion} compact />
            </div>
            <div className="hidden lg:block">
              <MenuUtilisateur utilisateur={utilisateur} deconnexion={deconnexion} />
            </div>
          </header>

          {onglets && (
            <nav aria-label="Pages du module" className="-mb-px flex gap-1.5 overflow-x-auto px-3 pb-3 pt-1 [scrollbar-width:none] lg:px-0 print:hidden">
              {onglets.map((l) => {
                const estActif = actif?.lien.href === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={estActif ? "page" : undefined}
                    className={cn("shrink-0 rounded-full px-4 py-2 text-[13.5px] font-semibold transition", estActif ? "bg-primary text-white shadow-[0_8px_18px_-10px_rgba(38,35,58,0.9)]" : "bg-white/70 text-foreground/70 hover:bg-white hover:text-foreground")}
                  >
                    {l.libelle}
                  </Link>
                );
              })}
            </nav>
          )}

          <main className="min-h-[calc(100vh-6rem)] flex-1 rounded-t-[30px] border border-white/80 bg-cadre/90 px-4 py-6 shadow-[0_10px_40px_-20px_rgba(38,35,58,0.25)] sm:px-6 lg:mb-0 lg:rounded-[30px] lg:px-8 lg:py-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
