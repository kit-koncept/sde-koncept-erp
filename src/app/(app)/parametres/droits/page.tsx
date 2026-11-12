import { Bouton, Carte, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { DESCRIPTIONS_ROLES, LIBELLES_ROLES, PERMISSIONS_RESERVEES, ROLES_PARAMETRABLES, ROLES_TOUS_DROITS } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { ordrePermissions, tousLesModules } from "@/modules/registry";
import { enregistrerDroits } from "./actions";

export default async function PageDroits({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  await exigerPermission("utilisateurs.gerer");
  const { ok, erreur } = await searchParams;

  const [permissions, droits] = await Promise.all([db.permission.findMany(), db.droitRole.findMany()]);
  const accordes = new Set(droits.map((d) => `${d.role}|${d.permissionCode}`));
  const modules = tousLesModules();
  const nomsModules = new Map(modules.map((m) => [m.id, `${m.numero}. ${m.nom}`]));
  const ordreModule = (id: string) => modules.find((m) => m.id === id)?.numero ?? 999;
  const ordre = ordrePermissions();
  const parModule = [...Map.groupBy(permissions, (p) => p.module).entries()]
    .sort(([a], [b]) => ordreModule(a) - ordreModule(b))
    .map(([m, perms]) => [m, perms.sort((a, b) => (ordre.get(a.code) ?? 999) - (ordre.get(b.code) ?? 999))] as const);

  return (
    <>
      <EnTetePage
        titre="Droits par rôle"
        sousTitre="Chaque ligne est un droit, chaque colonne un rôle. Cochez ce que chaque rôle peut faire, puis enregistrez."
      />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <Carte titre="Comment lire ce tableau" className="mb-6">
        <ul className="grid gap-x-6 gap-y-2 text-sm md:grid-cols-2">
          {ROLES_TOUS_DROITS.map((r) => (
            <li key={r}>
              <span className="font-medium text-slate-900">{LIBELLES_ROLES[r]}</span>
              <span className="text-slate-600"> — {DESCRIPTIONS_ROLES[r]} (pas de colonne : tout est autorisé d&apos;office)</span>
            </li>
          ))}
          {ROLES_PARAMETRABLES.map((r) => (
            <li key={r}>
              <span className="font-medium text-slate-900">{LIBELLES_ROLES[r]}</span>
              <span className="text-slate-600"> — {DESCRIPTIONS_ROLES[r]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-500">
          🔒 Les droits marqués d&apos;un cadenas sont réservés à l&apos;administrateur et à la Direction générale : ils ne peuvent pas être donnés à un autre rôle.
        </p>
      </Carte>

      <form action={enregistrerDroits} className="space-y-6">
        {parModule.map(([module, perms]) => (
          <Carte key={module} titre={nomsModules.get(module) ?? module}>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-600">
                    <th className="py-2 pr-4 font-medium">Droit</th>
                    {ROLES_PARAMETRABLES.map((r) => (
                      <th key={r} className="px-2 py-2 text-center font-medium" title={DESCRIPTIONS_ROLES[r]}>
                        {LIBELLES_ROLES[r]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {perms.map((p) => {
                    const reserve = PERMISSIONS_RESERVEES.includes(p.code);
                    return (
                      <tr key={p.code} className={reserve ? "bg-slate-50" : ""}>
                        <td className="py-2 pr-4">
                          <div className="text-slate-800">
                            {reserve && <span aria-hidden>🔒 </span>}
                            {p.libelle}
                          </div>
                          <div className="font-mono text-xs text-slate-400">{p.code}</div>
                        </td>
                        {ROLES_PARAMETRABLES.map((r) => (
                          <td key={r} className="px-2 py-2 text-center">
                            {reserve ? (
                              <span className="text-slate-300" title="Réservé à l'administrateur et à la DG">—</span>
                            ) : (
                              <input
                                type="checkbox"
                                name="droit"
                                value={`${r}|${p.code}`}
                                defaultChecked={accordes.has(`${r}|${p.code}`)}
                                aria-label={`${LIBELLES_ROLES[r]} — ${p.libelle}`}
                              />
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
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
