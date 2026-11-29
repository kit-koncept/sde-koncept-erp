import { Badge, BarrePagination, Bouton, Carte, Champ, EnTetePage, Liste, Message, Tableau } from "@sdek/noyau/ui";
import { lienPage, paginer } from "@sdek/noyau/pagination";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import Link from "next/link";
import { listerRoles } from "@sdek/noyau/roles";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { basculerActivation, creerUtilisateur, modifierRole, reinitialiserMotDePasse } from "./actions";

const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Libreville" });

export default async function PageUtilisateurs({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string; page?: string }> }) {
  const session = await exigerPermission("utilisateurs.gerer");
  const { ok, erreur, page } = await searchParams;
  const pagination = paginer(page, await db.utilisateur.count());
  const [utilisateurs, roles] = await Promise.all([
    db.utilisateur.findMany({
      orderBy: [{ actif: "desc" }, { nom: "asc" }],
      skip: pagination.skip,
      take: pagination.take,
      include: { roleDef: { select: { libelle: true, actif: true } }, _count: { select: { droitsSpecifiques: true } } },
    }),
    listerRoles({ actifsSeulement: true }),
  ]);
  const OPTIONS_ROLES = roles.map((r) => ({ valeur: r.code, libelle: r.libelle }));

  return (
    <>
      <EnTetePage titre="Utilisateurs" sousTitre="Comptes, rôles et accès. Un nouvel utilisateur doit changer son mot de passe à la première connexion." />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <div className="space-y-6">
        <Carte>
          <Tableau entetes={["Nom", "Email", "Rôle", "Statut", "Dernière connexion", "Actions"]}>
            {utilisateurs.map((u) => (
              <tr key={u.id} className={u.actif ? "" : "opacity-60"}>
                <td className="px-3 py-2 font-medium text-slate-800">
                  {u.nom}
                  {u.id === session.userId && <span className="ml-2 text-xs text-slate-500">(vous)</span>}
                </td>
                <td className="px-3 py-2 text-slate-600"><a href={`mailto:${u.email}`} className="break-all hover:underline">{u.email}</a></td>
                <td className="px-3 py-2">
                  <form action={modifierRole} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="role" defaultValue={u.role} className="rounded border border-slate-300 px-2 py-1">
                      {!u.roleDef.actif && <option value={u.role}>{u.roleDef.libelle} (désactivé)</option>}
                      {OPTIONS_ROLES.map((o) => (
                        <option key={o.valeur} value={o.valeur}>
                          {o.libelle}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="text-xs text-amber-700 hover:underline">
                      Appliquer
                    </button>
                  </form>
                </td>
                <td className="px-3 py-2">
                  {u.actif ? <Badge couleur="vert">Actif</Badge> : <Badge couleur="rouge">Désactivé</Badge>}
                  {u.doitChangerMotDePasse && <span className="ml-1"><Badge couleur="ambre">MDP provisoire</Badge></span>}
                </td>
                <td className="px-3 py-2 text-slate-600">{u.derniereConnexion ? dateFr.format(u.derniereConnexion) : "—"}</td>
                <td className="space-y-2 px-3 py-2">
                  <Link href={`/utilisateurs/${u.id}/droits`} className="block text-xs text-amber-700 hover:underline">
                    Droits{u._count.droitsSpecifiques > 0 ? ` (${u._count.droitsSpecifiques} exception${u._count.droitsSpecifiques > 1 ? "s" : ""})` : ""}
                  </Link>
                  <form action={basculerActivation}>
                    <input type="hidden" name="id" value={u.id} />
                    <button type="submit" className="text-xs text-slate-700 hover:underline">
                      {u.actif ? "Désactiver" : "Réactiver"}
                    </button>
                  </form>
                  <form action={reinitialiserMotDePasse} className="flex items-center gap-1">
                    <input type="hidden" name="id" value={u.id} />
                    <input
                      name="motDePasse"
                      type="text"
                      placeholder="Nouveau MDP provisoire"
                      className="w-40 rounded border border-slate-300 px-2 py-1 text-xs"
                      required
                    />
                    <button type="submit" className="text-xs text-amber-700 hover:underline">
                      Réinitialiser
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </Tableau>
          <BarrePagination {...pagination} lien={(p) => lienPage("/utilisateurs", {}, p)} />
        </Carte>

        <Carte titre="Nouvel utilisateur">
          <form action={creerUtilisateur} className="grid items-end gap-4 md:grid-cols-3">
            <Champ label="Nom complet *" name="nom" required />
            <Champ label="Email *" name="email" type="email" required />
            <Champ label="Téléphone" name="telephone" />
            <Liste label="Rôle" name="role" defaultValue="COMMERCIAL" options={OPTIONS_ROLES} />
            <Champ label="Mot de passe provisoire *" name="motDePasse" type="text" required aide="8 caractères min., une lettre et un chiffre." />
            <Bouton type="submit">Créer l&apos;utilisateur</Bouton>
          </form>
        </Carte>
      </div>
    </>
  );
}
