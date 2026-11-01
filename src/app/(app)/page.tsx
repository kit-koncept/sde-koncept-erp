import { Badge, Carte, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { texteMessage } from "@sdek/noyau/messages";
import { tousLesModules } from "@/modules/registry";

export default async function TableauDeBord({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const session = await exigerPermission("tableau_de_bord.voir");
  const { erreur } = await searchParams;

  return (
    <>
      <EnTetePage titre={`Bonjour ${session.nom}`} sousTitre="Vue d'ensemble de la plateforme SDE Koncept" />
      <Message erreur={texteMessage(erreur)} />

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
