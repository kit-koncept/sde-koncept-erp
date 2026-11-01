import { Badge, Bouton, Carte, Champ, EnTetePage, Liste, Message, Tableau } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { LIBELLES_ROLES, ROLES, type RoleCode } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { basculerActivation, creerUtilisateur, modifierRole, reinitialiserMotDePasse } from "./actions";

const OPTIONS_ROLES = ROLES.map((r) => ({ valeur: r, libelle: LIBELLES_ROLES[r] }));
const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Libreville" });

export default async function PageUtilisateurs({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const session = await exigerPermission("utilisateurs.gerer");
  const { ok, erreur } = await searchParams;
  const utilisateurs = await db.utilisateur.findMany({ orderBy: [{ actif: "desc" }, { nom: "asc" }] });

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
                <td className="px-3 py-2 text-slate-600">{u.email}</td>
                <td className="px-3 py-2">
                  <form action={modifierRole} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="role" defaultValue={u.role} className="rounded border border-slate-300 px-2 py-1">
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
        </Carte>

        <Carte titre="Nouvel utilisateur">
          <form action={creerUtilisateur} className="grid items-end gap-4 md:grid-cols-3">
            <Champ label="Nom complet *" name="nom" required />
            <Champ label="Email *" name="email" type="email" required />
            <Champ label="Téléphone" name="telephone" />
            <Liste label="Rôle" name="role" defaultValue={"COMMERCIAL" satisfies RoleCode} options={OPTIONS_ROLES} />
            <Champ label="Mot de passe provisoire *" name="motDePasse" type="text" required aide="8 caractères min., une lettre et un chiffre." />
            <Bouton type="submit">Créer l&apos;utilisateur</Bouton>
          </form>
        </Carte>
      </div>
    </>
  );
}
