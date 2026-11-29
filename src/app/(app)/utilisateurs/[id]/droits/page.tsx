// Droits d'un utilisateur : ceux de son rôle + exceptions individuelles.
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bouton, Carte, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { PERMISSIONS_RESERVEES, ROLES_TOUS_DROITS } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { ordrePermissions, tousLesModules } from "@/modules/registry";
import { enregistrerDroitsUtilisateur } from "./actions";

export default async function PageDroitsUtilisateur({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; erreur?: string }>;
}) {
  await exigerPermission("utilisateurs.gerer");
  const { id } = await params;
  const sp = await searchParams;
  const u = await db.utilisateur.findUnique({
    where: { id },
    include: { roleDef: { include: { droits: true } }, droitsSpecifiques: true },
  });
  if (!u) notFound();

  const tousDroits = ROLES_TOUS_DROITS.includes(u.role);
  const parRole = new Set(u.roleDef.actif ? u.roleDef.droits.map((d) => d.permissionCode) : []);
  const exceptions = new Map(u.droitsSpecifiques.map((d) => [d.permissionCode, d.accorde]));
  const permissions = (await db.permission.findMany()).filter((p) => !PERMISSIONS_RESERVEES.includes(p.code));
  const modules = tousLesModules();
  const nomModule = new Map(modules.map((m) => [m.id, `${m.numero}. ${m.nom}`]));
  const ordreModule = (m: string) => modules.find((x) => x.id === m)?.numero ?? 999;
  const ordre = ordrePermissions();
  const groupes = [...Map.groupBy(permissions, (p) => p.module).entries()]
    .sort(([a], [b]) => ordreModule(a) - ordreModule(b))
    .map(([m, ps]) => [m, ps.sort((a, b) => (ordre.get(a.code) ?? 999) - (ordre.get(b.code) ?? 999))] as const);

  return (
    <>
      <div className="mb-2 text-sm">
        <Link href="/utilisateurs" className="text-slate-500 hover:underline">
          ← Utilisateurs
        </Link>
      </div>
      <EnTetePage
        titre={`Droits de ${u.nom}`}
        sousTitre={`Rôle : ${u.roleDef.libelle}. Par défaut, ${u.nom} a les droits de son rôle ; vous pouvez en accorder ou en retirer certains à lui seul.`}
      />
      <Message ok={texteMessage(sp.ok)} erreur={texteMessage(sp.erreur)} />

      {tousDroits ? (
        <Carte>
          <p className="text-sm text-slate-700">
            {u.nom} a le rôle « {u.roleDef.libelle} » : tous les droits d&apos;office. Il n&apos;y a rien à régler ici.
          </p>
        </Carte>
      ) : (
        <form action={enregistrerDroitsUtilisateur} className="space-y-6">
          <input type="hidden" name="utilisateurId" value={u.id} />
          {groupes.map(([module, ps]) => (
            <Carte key={module} titre={nomModule.get(module) ?? module}>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-600">
                      <th className="py-2 pr-4 font-medium">Droit</th>
                      <th className="px-2 py-2 text-center font-medium">Par le rôle</th>
                      <th className="px-2 py-2 font-medium">Pour {u.nom}</th>
                      <th className="px-2 py-2 text-center font-medium">Résultat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ps.map((p) => {
                      const ex = exceptions.get(p.code);
                      const effectif = ex === undefined ? parRole.has(p.code) : ex;
                      return (
                        <tr key={p.code} className={ex !== undefined ? "bg-amber-50" : ""}>
                          <td className="py-2 pr-4">
                            <div className="text-slate-800">{p.libelle}</div>
                            <div className="font-mono text-xs text-slate-400">{p.code}</div>
                          </td>
                          <td className="px-2 py-2 text-center">{parRole.has(p.code) ? "✔" : <span className="text-slate-300">—</span>}</td>
                          <td className="px-2 py-2">
                            <select
                              name={`exception:${p.code}`}
                              defaultValue={ex === undefined ? "" : ex ? "accorde" : "retire"}
                              className="rounded border border-slate-300 px-2 py-1"
                              aria-label={`${p.libelle} pour ${u.nom}`}
                            >
                              <option value="">Comme le rôle</option>
                              <option value="accorde">Accordé en plus</option>
                              <option value="retire">Retiré</option>
                            </select>
                          </td>
                          <td className="px-2 py-2 text-center font-medium">
                            {effectif ? <span className="text-emerald-700">Oui</span> : <span className="text-slate-400">Non</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Carte>
          ))}
          <Bouton type="submit">Enregistrer les droits de {u.nom}</Bouton>
          <p className="text-xs text-slate-500">🔒 La gestion des utilisateurs et des droits reste réservée à l&apos;administrateur et à la DG.</p>
        </form>
      )}
    </>
  );
}
