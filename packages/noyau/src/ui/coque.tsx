"use client";
// Coque de l'application (style « bento »). Navigation à deux niveaux, chacun à un seul endroit :
//   - menu de gauche : les modules, rangés sous le titre de leur espace (Pilotage, Commercial…) ;
//   - onglets en haut de page : les pages du module ouvert (la période choisie est conservée).
// Sur téléphone, le même menu s'ouvre dans un tiroir.

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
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
  // Page hors menu (ex. formulaire de saisie) trouvée par la racine du module : on garde le module
  // mais aucun onglet n'est mis en avant, pour ne pas faire croire qu'on est sur la page d'accueil du module.
  if (meilleur && chemin !== meilleur.lien.href && meilleur.entree.liens[0].href === meilleur.lien.href && meilleur.lien.href.split("/").length === 2)
    return { ...meilleur, lien: { libelle: "", href: "" } };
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

/** Modules d'un ou plusieurs espaces : un lien par module (ses pages sont les onglets en haut de page). */
function ListeModules({ espaces, actif, titres }: { espaces: EspaceNav[]; actif: Actif | null; titres: boolean }) {
  return (
    <>
      {espaces.map((espace) => (
        <div key={espace.id} className="mb-2 [@media(max-height:780px)]:mb-1">
          {titres && <div className="px-2.5 pb-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{espace.nom}</div>}
          <ul className="space-y-0.5">
            {espace.entrees.map((entree) => {
              const contientActif = actif?.entree.id === entree.id;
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
              return (
                <li key={entree.id}>
                  <Link
                    href={entree.liens[0].href}
                    aria-current={contientActif ? "page" : undefined}
                    className={cn(
                      "group flex w-full items-center gap-2.5 rounded-xl px-2 py-[3px] text-[14px] font-semibold transition [@media(max-height:780px)]:py-px [@media(max-height:780px)]:text-[13.5px]",
                      contientActif ? "bg-white text-foreground shadow-[0_2px_10px_-4px_rgba(38,35,58,0.25)]" : "text-foreground/75 hover:bg-white/70 hover:text-foreground",
                    )}
                  >
                    <span className={cn("flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg transition [@media(max-height:780px)]:h-6 [@media(max-height:780px)]:w-6", contientActif ? "bg-primary text-citron" : "bg-white/80 text-foreground/60 group-hover:text-foreground")}>
                      <Icone nom={entree.icone} className="h-[17px] w-[17px]" />
                    </span>
                    <span className="flex-1 truncate">{entree.nom}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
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

/** Paramètres de période conservés d'un onglet à l'autre (mois, trimestre, dates libres…). */
const PARAMETRES_PERIODE = ["periode", "ref", "du", "au"];

function OngletsModule({ onglets, actif, suite = "" }: { onglets: LienNav[]; actif: string; suite?: string }) {
  return (
    <nav aria-label="Pages du module" className="-mb-px flex gap-1.5 overflow-x-auto px-3 pb-3 pt-1 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible lg:px-0 print:hidden">
      {onglets.map((l) => {
        const estActif = actif === l.href;
        return (
          <Link
            key={l.href}
            href={`${l.href}${suite}`}
            aria-current={estActif ? "page" : undefined}
            className={cn("shrink-0 rounded-full px-4 py-2 text-[13.5px] font-semibold transition", estActif ? "bg-primary text-white shadow-[0_8px_18px_-10px_rgba(38,35,58,0.9)]" : "bg-white/70 text-foreground/70 hover:bg-white hover:text-foreground")}
          >
            {l.libelle}
          </Link>
        );
      })}
    </nav>
  );
}

function OngletsAvecPeriode(props: { onglets: LienNav[]; actif: string }) {
  const sp = useSearchParams();
  const garder = new URLSearchParams();
  for (const k of PARAMETRES_PERIODE) {
    const v = sp.get(k);
    if (v) garder.set(k, v);
  }
  return <OngletsModule {...props} suite={garder.size ? `?${garder}` : ""} />;
}

function Barre({ espaces, societe, actif, fermer }: { espaces: EspaceNav[]; societe: Props["societe"]; actif: Actif | null; fermer?: () => void }) {
  return (
    <>
      <div className="mb-3 flex items-center gap-3 px-1">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3">
          <Logo societe={societe} />
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold text-foreground">{societe.nom}</span>
            <span className="block text-xs text-muted-foreground">Gestion intégrée</span>
          </span>
        </Link>
        {fermer && (
          <button type="button" onClick={fermer} className="rounded-xl bg-white p-2 text-foreground/70 shadow-sm" aria-label="Fermer le menu">
            <Icone nom="fermer" className="h-4 w-4" />
          </button>
        )}
      </div>
      <nav aria-label="Menu principal" className="-mx-1 flex-1 overflow-y-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ListeModules espaces={espaces} actif={actif} titres />
      </nav>
    </>
  );
}

export function Coque({ espaces, societe, utilisateur, deconnexion, agenda, children }: Props) {
  const chemin = usePathname();
  const actif = useMemo(() => lienActif(espaces, chemin), [espaces, chemin]);
  const [tiroir, setTiroir] = useState(false);

  // À chaque changement de page, le tiroir se ferme.
  useEffect(() => setTiroir(false), [chemin]);
  useEffect(() => {
    document.body.style.overflow = tiroir ? "hidden" : "";
  }, [tiroir]);

  const onglets = actif && actif.entree.liens.length > 1 ? actif.entree.liens : null;

  return (
    <div className="min-h-screen lg:p-4 print:p-0">
      <div className="flex gap-4">
        {/* Menu (ordinateur) */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[236px] shrink-0 flex-col rounded-[30px] border border-white/80 bg-white/60 px-3 py-4 shadow-[0_8px_30px_-12px_rgba(38,35,58,0.18)] backdrop-blur lg:flex print:hidden">
          <Barre espaces={espaces} societe={societe} actif={actif} />
        </aside>

        {/* Tiroir (téléphone et tablette) */}
        <div className={cn("fixed inset-0 z-50 lg:hidden print:hidden", !tiroir && "pointer-events-none")} aria-hidden={!tiroir}>
          <div className={cn("absolute inset-0 bg-primary/40 backdrop-blur-sm transition-opacity", tiroir ? "opacity-100" : "opacity-0")} onClick={() => setTiroir(false)} />
          <aside className={cn("absolute inset-y-2 left-2 flex w-[300px] max-w-[88vw] flex-col rounded-[28px] bg-cadre p-4 shadow-2xl transition-transform", tiroir ? "translate-x-0" : "-translate-x-[110%]")}>
            <Barre espaces={espaces} societe={societe} actif={actif} fermer={() => setTiroir(false)} />
          </aside>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 px-4 backdrop-blur lg:static lg:h-14 lg:px-1 lg:backdrop-blur-none print:hidden">
            <button type="button" onClick={() => setTiroir(true)} className="rounded-2xl bg-white p-2.5 text-foreground shadow-sm lg:hidden" aria-label="Ouvrir le menu">
              <Icone nom="menu" className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              {actif && (
                <>
                  <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-citron sm:flex">
                    <Icone nom={actif.entree.icone} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-[15px] font-bold text-foreground">{actif.entree.nom}</span>
                    <span className="hidden text-xs text-muted-foreground sm:block">{actif.espace.nom}</span>
                  </span>
                </>
              )}
            </div>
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

          {onglets && actif && (
            <Suspense fallback={<OngletsModule onglets={onglets} actif={actif.lien.href} />}>
              <OngletsAvecPeriode onglets={onglets} actif={actif.lien.href} />
            </Suspense>
          )}

          <main className="min-h-[calc(100vh-6rem)] flex-1 rounded-t-[30px] border border-white/80 bg-cadre/90 px-4 py-6 shadow-[0_10px_40px_-20px_rgba(38,35,58,0.25)] sm:px-6 lg:rounded-[30px] lg:px-6 lg:py-7 2xl:px-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
