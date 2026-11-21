import Link from "next/link";
import { MenuLateral, type GroupeMenu } from "@sdek/noyau/ui/menu-lateral";
import { exigerSession } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { TABLEAUX_DE_BORD, permissionTableau } from "@sdek/noyau/tableaux-de-bord";
import { db } from "@sdek/noyau/db";
import { tousLesModules } from "@/modules/registry";
import { seDeconnecter } from "../connexion/actions";

export default async function LayoutApplication({ children }: { children: React.ReactNode }) {
  const session = await exigerSession();
  const societe = await db.societe.findUnique({ where: { id: 1 }, select: { raisonSociale: true, logoType: true, logoModifieLe: true } });

  // Le menu est construit à partir du registre des modules et des droits de l'utilisateur.
  const tableaux: GroupeMenu = {
    id: "tableaux-de-bord",
    nom: "Tableaux de bord",
    aVenir: false,
    liens: TABLEAUX_DE_BORD.filter((t) => peut(session, permissionTableau(t.id))).map((t) => ({ libelle: t.titre, href: `/tableaux-de-bord/${t.id}` })),
  };
  const groupes: GroupeMenu[] = [tableaux, ...tousLesModules()
    .map((m) => ({
      id: m.id,
      nom: m.nom,
      aVenir: m.statut === "a_venir",
      liens: m.menu.filter((l) => peut(session, l.permission)).map(({ libelle, href }) => ({ libelle, href })),
    }))
    ].filter((g) => g.aVenir || g.liens.length > 0);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="w-full shrink-0 bg-slate-900 text-slate-100 md:w-64 print:hidden">
        <div className="flex items-center gap-3 px-5 py-4">
          {societe?.logoType ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/societe/logo?v=${societe.logoModifieLe?.getTime() ?? 0}`}
              alt=""
              className="h-10 w-10 rounded-md bg-white object-contain p-0.5"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-600 font-bold">SK</div>
          )}
          <div>
            <div className="text-sm font-semibold">{societe?.raisonSociale ?? "SDE Koncept"}</div>
            <div className="text-xs text-slate-400">Gestion</div>
          </div>
        </div>
        <MenuLateral groupes={groupes} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end print:hidden gap-4 border-b border-slate-200 bg-white px-4 py-3 text-sm md:px-6">
          <Link href="/mon-compte" className="text-slate-700 hover:underline">
            {session.nom} · {session.roleLibelle}
          </Link>
          <form action={seDeconnecter}>
            <button type="submit" className="text-slate-500 hover:text-slate-900">
              Déconnexion
            </button>
          </form>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
