// Page d'accueil : tableau de bord « bento » alimenté par les widgets des modules (tableau "accueil").
import Link from "next/link";
import { Message } from "@sdek/noyau/ui";
import { Icone, type NomIcone } from "@sdek/noyau/ui/icones";
import { cn } from "@sdek/noyau/ui/shadcn/utils";
import { Card } from "@sdek/noyau/ui/shadcn/card";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { texteMessage } from "@sdek/noyau/messages";
import { peut } from "@sdek/noyau/auth/permissions";
import { dateLongue } from "@sdek/noyau/dates";
import { calculerPeriode, lirePeriode, parametresPeriode, type TypePeriode } from "@sdek/noyau/periodes";
import { TABLEAUX_DE_BORD, permissionTableau } from "@sdek/noyau/tableaux-de-bord";
import { construireMenu } from "@/modules/navigation";
import { indicateursDuTableau, moduleInstalle } from "@/modules/registry";

/** Raccourcis de création, affichés si le module est installé et l'utilisateur autorisé. */
const RACCOURCIS: { module: string; permission: string; libelle: string; href: string; icone: NomIcone }[] = [
  { module: "ventes", permission: "ventes.devis", libelle: "Devis", href: "/ventes/nouveau?type=DEVIS", icone: "ventes" },
  { module: "tiers", permission: "tiers.gerer", libelle: "Prospect", href: "/tiers/nouveau?nature=PROSPECT", icone: "tiers" },
  { module: "frais", permission: "frais.saisir", libelle: "Dépense", href: "/frais/depenses/nouvelle", icone: "frais" },
  { module: "btp", permission: "btp.gerer", libelle: "Chantier", href: "/btp/nouveau", icone: "chantier" },
  { module: "agenda", permission: "agenda.saisir", libelle: "Événement", href: "/agenda/evenements/nouveau", icone: "agenda" },
];

const PERIODES: { type: Exclude<TypePeriode, "personnalisee">; libelle: string }[] = [
  { type: "semaine", libelle: "Semaine" },
  { type: "mois", libelle: "Mois" },
  { type: "trimestre", libelle: "Trimestre" },
  { type: "annee", libelle: "Année" },
];

/** Largeur des widgets sur la grille (12 colonnes sur grand écran, 2 sur tablette). */
const COLONNES: Record<number, string> = {
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  5: "sm:col-span-2 lg:col-span-5",
  6: "sm:col-span-2 lg:col-span-6",
  7: "sm:col-span-2 lg:col-span-7",
  8: "sm:col-span-2 lg:col-span-8",
  9: "sm:col-span-2 lg:col-span-9",
  12: "sm:col-span-2 lg:col-span-12",
};

export default async function Accueil({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await exigerPermission("tableau_de_bord.voir");
  const sp = await searchParams;
  const periode = lirePeriode(sp);
  const widgets = indicateursDuTableau("accueil").filter((i) => peut(session, i.permission));
  const tableaux = TABLEAUX_DE_BORD.filter((t) => peut(session, permissionTableau(t.id)));
  const raccourcis = RACCOURCIS.filter((r) => moduleInstalle(r.module) && peut(session, r.permission));
  const prenom = session.nom.split(/\s+/)[0];
  const lien = (type: Exclude<TypePeriode, "personnalisee">) => `/?${new URLSearchParams(parametresPeriode(calculerPeriode(type, new Date())))}`;

  return (
    <>
      <Message erreur={texteMessage(sp.erreur)} />

      {/* En-tête : salutation, période, raccourcis */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium capitalize text-muted-foreground">{dateLongue(new Date())}</p>
          <h1 className="mt-0.5 text-[30px] font-bold leading-tight tracking-tight text-foreground sm:text-[34px]">Bonjour {prenom}</h1>
          <p className="text-sm text-muted-foreground">Voici l&apos;activité de SDE Koncept · {periode.libelle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="Période" className="flex rounded-full bg-white p-1 shadow-sm">
            {PERIODES.map((p) => (
              <Link key={p.type} href={lien(p.type)} className={cn("rounded-full px-4 py-1.5 text-sm font-semibold transition", periode.type === p.type ? "bg-primary text-white" : "text-foreground/60 hover:text-foreground")}>
                {p.libelle}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {raccourcis.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {raccourcis.map((r) => (
            <Link key={r.href} href={r.href} className="group flex shrink-0 items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-foreground shadow-sm transition hover:shadow-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-citron text-primary transition group-hover:bg-primary group-hover:text-citron">
                <Icone nom="plus" className="h-4 w-4" />
              </span>
              {r.libelle}
            </Link>
          ))}
        </div>
      )}

      {widgets.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {widgets.map(({ Composant, ...w }) => (
            <div key={`${w.module}.${w.id}`} className={cn("min-w-0", COLONNES[w.colonnes ?? 4] ?? "lg:col-span-4")}>
              {w.nu ? (
                <Composant periode={periode} session={session} />
              ) : (
                <Card className="h-full">
                  <div className="text-base font-semibold">{w.titre}</div>
                  <Composant periode={periode} session={session} />
                </Card>
              )}
            </div>
          ))}
        </div>
      ) : (
        <PlanDuSite session={session} />
      )}

      {tableaux.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">Tableaux de bord détaillés</h2>
          <div className="flex flex-wrap gap-2">
            {tableaux.map((t) => (
              <Link key={t.id} href={`/tableaux-de-bord/${t.id}?${new URLSearchParams(parametresPeriode(periode))}`} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-foreground/80 shadow-sm transition hover:text-foreground hover:shadow-md">
                <Icone nom="tableau" className="h-4 w-4 text-lavande" />
                {t.titre}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/** Sans widget autorisé (ex. rôle très restreint) : accès direct aux modules. */
function PlanDuSite({ session }: { session: Parameters<typeof construireMenu>[0] }) {
  const espaces = construireMenu(session);
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {espaces.flatMap((e) =>
        e.entrees
          .filter((x) => !x.aVenir && x.id !== "accueil")
          .map((x) => (
            <Link key={x.id} href={x.liens[0].href} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm transition hover:shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-citron">
                <Icone nom={x.icone} className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-foreground">{x.nom}</span>
                <span className="block text-xs text-muted-foreground">{e.nom}</span>
              </span>
            </Link>
          )),
      )}
    </div>
  );
}
