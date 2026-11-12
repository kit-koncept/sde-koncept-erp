import { Badge, Carte, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { texteMessage } from "@sdek/noyau/messages";
import Link from "next/link";
import { peut } from "@sdek/noyau/auth/permissions";
import { TABLEAUX_DE_BORD, permissionTableau } from "@sdek/noyau/tableaux-de-bord";
import { tousLesModules } from "@/modules/registry";

export default async function TableauDeBord({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const session = await exigerPermission("tableau_de_bord.voir");
  const { erreur } = await searchParams;

  return (
    <>
      <EnTetePage titre={`Bonjour ${session.nom}`} sousTitre="Vue d'ensemble de la plateforme SDE Koncept" />
      <Message erreur={texteMessage(erreur)} />

      {TABLEAUX_DE_BORD.some((t) => peut(session, permissionTableau(t.id))) && (
        <Carte titre="Mes tableaux de bord" className="mb-6">
          <ul className="flex flex-wrap gap-2">
            {TABLEAUX_DE_BORD.filter((t) => peut(session, permissionTableau(t.id))).map((t) => (
              <li key={t.id}>
                <Link href={`/tableaux-de-bord/${t.id}`} className="inline-block rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-amber-400 hover:bg-amber-50">
                  {t.titre}
                </Link>
              </li>
            ))}
          </ul>
        </Carte>
      )}

      <Carte titre="Modules de la plateforme">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tousLesModules().map((m) => (
            <li key={m.id} className="rounded-md border border-slate-200 p-4">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-medium text-slate-800">
                  {m.numero}. {m.nom}
                </span>
                {m.statut === "actif" ? <Badge couleur="vert">Actif{m.version ? ` · v${m.version}` : ""}</Badge> : <Badge>À venir</Badge>}
              </div>
              <p className="text-sm text-slate-500">{m.description}</p>
            </li>
          ))}
        </ul>
      </Carte>
    </>
  );
}
