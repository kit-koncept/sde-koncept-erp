import Link from "next/link";
import { Badge, BarrePagination, Bouton, Carte, Champ, EnTetePage, Liste, Message, ZoneTexte } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { lienPage, paginer } from "@sdek/noyau/pagination";
import { creerRole, modifierRoleDefinition, supprimerRole } from "./actions";

export default async function PageRoles({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string; page?: string }> }) {
  await exigerPermission("utilisateurs.gerer");
  const sp = await searchParams;
  const pagination = paginer(sp.page, await db.role.count());
  const [roles, modeles] = await Promise.all([
    db.role.findMany({
      orderBy: [{ actif: "desc" }, { ordre: "asc" }, { libelle: "asc" }],
      skip: pagination.skip,
      take: pagination.take,
      include: { _count: { select: { utilisateurs: true, droits: true } } },
    }),
    db.role.findMany({ where: { systeme: false, actif: true }, orderBy: { ordre: "asc" }, select: { code: true, libelle: true } }),
  ]);

  return (
    <>
      <EnTetePage
        titre="Rôles"
        sousTitre="Un rôle regroupe des droits. Créez les rôles dont vous avez besoin, puis cochez leurs droits dans « Droits par rôle »."
        actions={
          <Link href="/parametres/droits" className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Droits par rôle →
          </Link>
        }
      />
      <Message ok={texteMessage(sp.ok)} erreur={texteMessage(sp.erreur)} />

      <Carte>
        <div className="hidden grid-cols-[2fr_3fr_7rem_8rem_auto] gap-4 border-b border-slate-200 px-2 pb-2 text-xs font-medium uppercase tracking-wide text-slate-500 md:grid">
          <span>Rôle</span>
          <span>Description</span>
          <span className="text-center">Utilisateurs</span>
          <span>Type</span>
          <span className="w-20" />
        </div>
        <ul className="divide-y divide-slate-100">
          {roles.map((r) => (
            <li key={r.code} className={`py-2 ${r.actif ? "" : "opacity-60"}`}>
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-2 rounded px-2 py-1 hover:bg-slate-50 md:grid-cols-[2fr_3fr_7rem_8rem_auto] md:gap-4">
                  <span>
                    <span className="font-medium text-slate-800">{r.libelle}</span>
                    <span className="ml-2 font-mono text-xs text-slate-400">{r.code}</span>
                  </span>
                  <span className="hidden text-sm text-slate-600 md:block">{r.description ?? "—"}</span>
                  <span className="hidden text-center text-sm md:block">{r._count.utilisateurs}</span>
                  <span className="hidden md:block">
                    {r.systeme ? <Badge couleur="ambre">Tous droits</Badge> : r.deBase ? <Badge>De base</Badge> : <Badge couleur="vert">Créé</Badge>}
                    {!r.actif && <span className="ml-1"><Badge couleur="rouge">Désactivé</Badge></span>}
                  </span>
                  <span className="w-20 text-right text-sm text-amber-700">{r.systeme ? "" : "Modifier ▸"}</span>
                </summary>
                {!r.systeme && (
                  <div className="mt-2 rounded-md bg-slate-50 p-3">
                    <form action={modifierRoleDefinition} className="grid gap-3 md:grid-cols-[2fr_3fr_7rem]">
                      <input type="hidden" name="code" value={r.code} />
                      <Champ label="Nom du rôle" name="libelle" defaultValue={r.libelle} required />
                      <Champ label="Description" name="description" defaultValue={r.description ?? ""} />
                      <Champ label="Ordre" name="ordre" type="number" min={0} defaultValue={r.ordre} />
                      <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" name="actif" defaultChecked={r.actif} /> Rôle actif
                      </label>
                      <div className="flex items-center gap-3 md:col-span-2">
                        <Bouton type="submit" variante="secondaire">
                          Enregistrer
                        </Bouton>
                        <span className="text-xs text-slate-500">{r._count.droits} droit(s) coché(s)</span>
                      </div>
                    </form>
                    {!r.deBase && r._count.utilisateurs === 0 && (
                      <form action={supprimerRole} className="mt-2">
                        <input type="hidden" name="code" value={r.code} />
                        <button type="submit" className="text-xs text-red-700 hover:underline">
                          Supprimer ce rôle
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </details>
            </li>
          ))}
        </ul>
        <BarrePagination {...pagination} lien={(p) => lienPage("/parametres/roles", {}, p)} />
      </Carte>

      <Carte titre="Créer un rôle" className="mt-6">
        <form action={creerRole} className="grid gap-4 md:grid-cols-2">
          <Champ label="Nom du rôle *" name="libelle" required placeholder="Responsable achats, Magasinier, Conducteur de travaux…" />
          <Liste
            label="Partir des droits de"
            name="modele"
            defaultValue=""
            options={[{ valeur: "", libelle: "— Aucun droit au départ —" }, ...modeles.map((m) => ({ valeur: m.code, libelle: m.libelle }))]}
          />
          <div className="md:col-span-2">
            <ZoneTexte label="Description" name="description" placeholder="Ce que fait ce rôle dans l'entreprise" />
          </div>
          <input type="hidden" name="ordre" value="500" />
          <div>
            <Bouton type="submit">Créer le rôle</Bouton>
            <p className="mt-2 text-xs text-slate-500">Vous serez ensuite dirigé vers « Droits par rôle » pour ajuster ses droits.</p>
          </div>
        </form>
      </Carte>
    </>
  );
}
