import { Bouton, Carte, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import Link from "next/link";
import { PERMISSIONS_RESERVEES } from "@sdek/noyau/auth/permissions";
import { listerRoles } from "@sdek/noyau/roles";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { ordrePermissions, tousLesModules } from "@/modules/registry";
import { enregistrerDroits } from "./actions";

export default async function PageDroits({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  await exigerPermission("utilisateurs.gerer");
  const { ok, erreur } = await searchParams;

  const [permissions, droits, roles] = await Promise.all([db.permission.findMany(), db.droitRole.findMany(), listerRoles({ actifsSeulement: true })]);
  const systeme = roles.filter((r) => r.systeme);
  const parametrables = roles.filter((r) => !r.systeme);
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
          {systeme.map((r) => (
            <li key={r.code}>
              <span className="font-medium text-slate-900">{r.libelle}</span>
              <span className="text-slate-600"> — {r.description} (pas de colonne : tout est autorisé d&apos;office)</span>
            </li>
          ))}
          {parametrables.map((r) => (
            <li key={r.code}>
              <span className="font-medium text-slate-900">{r.libelle}</span>
              {r.description && <span className="text-slate-600"> — {r.description}</span>}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-500">
          🔒 Les droits marqués d&apos;un cadenas sont réservés à l&apos;administrateur et à la Direction générale : ils ne peuvent pas être donnés à un autre rôle.
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Pour créer un rôle : <Link href="/parametres/roles" className="text-amber-700 hover:underline">Rôles</Link>. Pour donner ou retirer un droit à une seule personne : bouton « Droits » dans{" "}
          <Link href="/utilisateurs" className="text-amber-700 hover:underline">Utilisateurs</Link>.
        </p>
      </Carte>

      <form action={enregistrerDroits} className="space-y-6">
        {parModule.map(([module, perms]) => (
          <Carte key={module} titre={nomsModules.get(module) ?? module}>
            <div className="md:overflow-x-auto">
              <table className="tableau-cartes min-w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-600">
                    <th className="py-2 pr-4 font-medium">Droit</th>
                    {parametrables.map((r) => (
                      <th key={r.code} className="px-1.5 py-2 text-center text-xs font-medium leading-tight" title={r.description ?? ""}>
                        {r.libelle}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {perms.map((p) => {
                    const reserve = PERMISSIONS_RESERVEES.includes(p.code);
                    return (
                      <tr key={p.code} className={reserve ? "bg-slate-50" : ""}>
                        <td className="py-2 pr-4" data-label="">
                          <div className="font-semibold text-slate-800 md:font-normal">
                            {reserve && <span aria-hidden>🔒 </span>}
                            {p.libelle}
                          </div>
                          <div className="font-mono text-xs text-slate-400">{p.code}</div>
                        </td>
                        {parametrables.map(({ code: r, libelle }) => (
                          <td key={r} className="px-2 py-2 text-center" data-label={libelle}>
                            {reserve ? (
                              <span className="text-slate-300" title="Réservé à l'administrateur et à la DG">—</span>
                            ) : (
                              <input
                                type="checkbox"
                                name="droit"
                                value={`${r}|${p.code}`}
                                defaultChecked={accordes.has(`${r}|${p.code}`)}
                                aria-label={`${libelle} — ${p.libelle}`}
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
