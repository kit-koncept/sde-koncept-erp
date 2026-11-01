import { Bouton, Carte, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { LIBELLES_ROLES, ROLES } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { tousLesModules } from "@/modules/registry";
import { enregistrerDroits } from "./actions";

const ROLES_EDITABLES = ROLES.filter((r) => r !== "ADMIN");

export default async function PageDroits({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  await exigerPermission("utilisateurs.gerer");
  const { ok, erreur } = await searchParams;

  const [permissions, droits] = await Promise.all([
    db.permission.findMany({ orderBy: [{ module: "asc" }, { code: "asc" }] }),
    db.droitRole.findMany(),
  ]);
  const accordes = new Set(droits.map((d) => `${d.role}|${d.permissionCode}`));
  const modules = tousLesModules();
  const nomsModules = new Map(modules.map((m) => [m.id, `${m.numero}. ${m.nom}`]));
  const ordre = (id: string) => modules.find((m) => m.id === id)?.numero ?? 999;
  const parModule = [...Map.groupBy(permissions, (p) => p.module).entries()].sort(([a], [b]) => ordre(a) - ordre(b));

  return (
    <>
      <EnTetePage
        titre="Droits par rôle"
        sousTitre="Chaque module déclare ses droits. Cochez ce que chaque rôle peut faire. L'administrateur a toujours tous les droits."
      />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <form action={enregistrerDroits} className="space-y-6">
        {parModule.map(([module, perms]) => (
          <Carte key={module} titre={nomsModules.get(module) ?? module}>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-600">
                    <th className="py-2 pr-4 font-medium">Droit</th>
                    {ROLES_EDITABLES.map((r) => (
                      <th key={r} className="px-2 py-2 text-center font-medium">
                        {LIBELLES_ROLES[r]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {perms.map((p) => (
                    <tr key={p.code}>
                      <td className="py-2 pr-4">
                        <div className="text-slate-800">{p.libelle}</div>
                        <div className="font-mono text-xs text-slate-400">{p.code}</div>
                      </td>
                      {ROLES_EDITABLES.map((r) => (
                        <td key={r} className="px-2 py-2 text-center">
                          <input
                            type="checkbox"
                            name="droit"
                            value={`${r}|${p.code}`}
                            defaultChecked={accordes.has(`${r}|${p.code}`)}
                            aria-label={`${LIBELLES_ROLES[r]} — ${p.libelle}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Carte>
        ))}
        <Bouton type="submit">Enregistrer les droits</Bouton>
      </form>
    </>
  );
}
