import { BarrePagination, Bouton, Carte, Champ, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { formaterNumero } from "@sdek/noyau/numerotation-format";
import { lienPage, paginer } from "@sdek/noyau/pagination";
import { modifierSequence } from "./actions";

export default async function PageNumerotation({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string; page?: string }> }) {
  const session = await exigerPermission("parametres.voir");
  const sp = await searchParams;
  const peutGerer = peut(session, "parametres.gerer");
  const pagination = paginer(sp.page, await db.sequenceDocument.count());
  const sequences = await db.sequenceDocument.findMany({ orderBy: { libelle: "asc" }, skip: pagination.skip, take: pagination.take });
  const annee = new Date().getFullYear();

  return (
    <>
      <EnTetePage
        titre="Numérotation des documents"
        sousTitre="Chaque type de document a son compteur. Les numéros sont attribués automatiquement, sans trou ni doublon."
      />
      <Message ok={texteMessage(sp.ok)} erreur={texteMessage(sp.erreur)} />

      <Carte>
        <div className="hidden grid-cols-[2fr_2fr_1fr_1fr_auto] gap-4 border-b border-slate-200 px-2 pb-2 text-xs font-medium uppercase tracking-wide text-slate-500 md:grid">
          <span>Document</span>
          <span>Prochain numéro</span>
          <span>Chiffres</span>
          <span>Remise à 1</span>
          <span className="w-20" />
        </div>
        <ul className="divide-y divide-slate-100">
          {sequences.map((s) => {
            const numero = s.remiseAZeroAnnuelle && s.anneeCourante !== annee ? 1 : s.prochainNumero;
            const apercu = formaterNumero({ format: s.format, prefixe: s.prefixe, annee, numero, longueurNumero: s.longueurNumero });
            return (
              <li key={s.id} className="py-2">
                <details className="group">
                  <summary className="grid cursor-pointer list-none grid-cols-2 items-center gap-2 rounded px-2 py-1 hover:bg-slate-50 md:grid-cols-[2fr_2fr_1fr_1fr_auto] md:gap-4">
                    <span className="font-medium text-slate-800">{s.libelle}</span>
                    <span className="font-mono text-sm text-slate-700">{apercu}</span>
                    <span className="text-sm text-slate-600">{s.longueurNumero} chiffres</span>
                    <span className="text-sm text-slate-600">{s.remiseAZeroAnnuelle ? "Chaque année" : "Jamais"}</span>
                    <span className="w-20 text-right text-sm text-amber-700 group-open:hidden">{peutGerer ? "Modifier ▸" : "Détails ▸"}</span>
                    <span className="hidden w-20 text-right text-sm text-slate-500 group-open:inline">Fermer ▾</span>
                  </summary>
                  <form action={modifierSequence} className="mt-3 grid gap-3 rounded-md bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-5">
                    <input type="hidden" name="id" value={s.id} />
                    <fieldset disabled={!peutGerer} className="contents">
                      <Champ label="Préfixe" name="prefixe" defaultValue={s.prefixe} required />
                      <Champ label="Format" name="format" defaultValue={s.format} required aide="{PREFIXE} {AAAA} {AA} {NUM}" />
                      <Champ label="Nombre de chiffres" name="longueurNumero" type="number" min={1} max={10} defaultValue={s.longueurNumero} />
                      <Champ label="Prochain numéro" name="prochainNumero" type="number" min={1} defaultValue={s.prochainNumero} />
                      <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
                        <input type="checkbox" name="remiseAZeroAnnuelle" defaultChecked={s.remiseAZeroAnnuelle} /> Repartir à 1 chaque année
                      </label>
                      {peutGerer && (
                        <div className="sm:col-span-2 lg:col-span-5">
                          <Bouton type="submit" variante="secondaire">
                            Enregistrer
                          </Bouton>
                        </div>
                      )}
                    </fieldset>
                  </form>
                </details>
              </li>
            );
          })}
        </ul>
        <BarrePagination {...pagination} lien={(p) => lienPage("/parametres/numerotation", {}, p)} />
      </Carte>
      <p className="mt-3 text-xs text-slate-500">
        Attention : baisser le « prochain numéro » peut créer des doublons avec des documents existants. À faire uniquement avant la mise en service.
      </p>
    </>
  );
}
