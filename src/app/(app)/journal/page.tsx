// Journal d'activité : qui a fait quoi, quand, sur quel élément.
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { BarrePagination, Carte, EnTetePage } from "@sdek/noyau/ui";
import { SelecteurPeriode } from "@sdek/noyau/ui/periode";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { db } from "@sdek/noyau/db";
import { lienPage, paginer } from "@sdek/noyau/pagination";
import { dansPeriode, lirePeriode, parametresPeriode } from "@sdek/noyau/periodes";
import { LIBELLES_ACTIONS, detailsLisibles } from "@/lib/journal-format";
import { decrireEntite, entitesConnues } from "@/modules/registry";

const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium", timeZone: "Africa/Libreville" });
const champ = "mt-1 block rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";

export default async function PageJournal({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await exigerPermission("journal.voir");
  const sp = await searchParams;
  const periode = lirePeriode(sp);
  const filtres = { utilisateur: sp.utilisateur, action: sp.action, entite: sp.entite };

  const where: Prisma.JournalAuditWhereInput = {
    date: dansPeriode(periode),
    ...(filtres.utilisateur ? { utilisateurId: filtres.utilisateur } : {}),
    ...(filtres.action ? { action: filtres.action } : {}),
    ...(filtres.entite ? { entite: filtres.entite } : {}),
  };
  const pagination = paginer(sp.page, await db.journalAudit.count({ where }));
  const [lignes, utilisateurs] = await Promise.all([
    db.journalAudit.findMany({
      where,
      orderBy: { date: "desc" },
      skip: pagination.skip,
      take: pagination.take,
      include: { utilisateur: { select: { nom: true } } },
    }),
    db.utilisateur.findMany({ select: { id: true, nom: true }, orderBy: { nom: "asc" } }),
  ]);
  const parametres = { ...filtres, ...parametresPeriode(periode) };

  return (
    <>
      <EnTetePage titre="Journal d'activité" sousTitre="Qui a fait quoi sur la plateforme, et quand. Chaque connexion, création, modification et export est enregistré." />
      <SelecteurPeriode periode={periode} base="/journal" autres={filtres} />

      <Carte className="mb-4">
        <form method="get" action="/journal" className="flex flex-wrap items-end gap-3">
          {Object.entries(parametresPeriode(periode)).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <label className="text-sm font-medium text-slate-700">
            Utilisateur
            <select name="utilisateur" defaultValue={filtres.utilisateur ?? ""} className={champ}>
              <option value="">Tous</option>
              {utilisateurs.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nom}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Action
            <select name="action" defaultValue={filtres.action ?? ""} className={champ}>
              <option value="">Toutes</option>
              {Object.entries(LIBELLES_ACTIONS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Élément
            <select name="entite" defaultValue={filtres.entite ?? ""} className={champ}>
              <option value="">Tous</option>
              {entitesConnues().map((e) => (
                <option key={e.code} value={e.code}>
                  {e.libelle}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900">
            Filtrer
          </button>
          <Link href={`/journal?${new URLSearchParams(parametresPeriode(periode))}`} className="pb-2 text-sm text-slate-500 hover:underline">
            Effacer les filtres
          </Link>
        </form>
      </Carte>

      <Carte>
        {lignes.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">Aucune opération sur cette période avec ces filtres.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {lignes.map((l) => {
              const e = decrireEntite(l.entite, l.entiteId);
              const details = detailsLisibles(l.details);
              return (
                <li key={l.id} className="grid gap-1 py-3 text-sm md:grid-cols-[10rem_10rem_1fr]">
                  <span className="text-slate-500">{dateFr.format(l.date)}</span>
                  <span className="font-medium text-slate-800">{l.utilisateur?.nom ?? "—"}</span>
                  <div className="min-w-0">
                    <span className="font-medium text-slate-900">{LIBELLES_ACTIONS[l.action] ?? l.action}</span>
                    <span className="text-slate-600"> · </span>
                    {e.lien ? (
                      <Link href={e.lien} className="text-amber-700 hover:underline">
                        {e.libelle}
                      </Link>
                    ) : (
                      <span className="text-slate-700">{e.libelle}</span>
                    )}
                    {details.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs break-words text-slate-500">
                        {details.slice(0, 6).map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                        {details.length > 6 && <li>… et {details.length - 6} autre(s) changement(s)</li>}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <BarrePagination {...pagination} lien={(p) => lienPage("/journal", parametres, p)} />
      </Carte>
    </>
  );
}
