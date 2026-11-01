import { Bouton, Carte, EnTetePage, Message, Tableau } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { formaterNumero } from "@sdek/noyau/numerotation-format";
import { modifierSequence } from "./actions";

export default async function PageNumerotation({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const session = await exigerPermission("parametres.voir");
  const { ok, erreur } = await searchParams;
  const peutGerer = peut(session, "parametres.gerer");
  const sequences = await db.sequenceDocument.findMany({ orderBy: { libelle: "asc" } });
  const annee = new Date().getFullYear();

  return (
    <>
      <EnTetePage
        titre="Numérotation des documents"
        sousTitre="Jetons possibles : {PREFIXE}, {AAAA}, {AA}, {NUM}. Les numéros sont attribués sans trou ni doublon."
      />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <Carte>
        <Tableau entetes={["Document", "Préfixe", "Format", "Chiffres", "Prochain n°", "Remise à 1 chaque année", "Aperçu", ""]}>
          {sequences.map((s) => {
            const idForm = `seq-${s.id}`;
            const numeroApercu = s.remiseAZeroAnnuelle && s.anneeCourante !== annee ? 1 : s.prochainNumero;
            return (
              <tr key={s.id}>
                <td className="px-3 py-2 font-medium text-slate-800">
                  {s.libelle}
                  <form id={idForm} action={modifierSequence}>
                    <input type="hidden" name="id" value={s.id} />
                  </form>
                </td>
                <td className="px-3 py-2">
                  <input form={idForm} name="prefixe" defaultValue={s.prefixe} disabled={!peutGerer} className="w-20 rounded border border-slate-300 px-2 py-1" />
                </td>
                <td className="px-3 py-2">
                  <input form={idForm} name="format" defaultValue={s.format} disabled={!peutGerer} className="w-52 rounded border border-slate-300 px-2 py-1" />
                </td>
                <td className="px-3 py-2">
                  <input form={idForm} name="longueurNumero" type="number" min={1} max={10} defaultValue={s.longueurNumero} disabled={!peutGerer} className="w-16 rounded border border-slate-300 px-2 py-1" />
                </td>
                <td className="px-3 py-2">
                  <input form={idForm} name="prochainNumero" type="number" min={1} defaultValue={s.prochainNumero} disabled={!peutGerer} className="w-20 rounded border border-slate-300 px-2 py-1" />
                </td>
                <td className="px-3 py-2 text-center">
                  <input form={idForm} name="remiseAZeroAnnuelle" type="checkbox" defaultChecked={s.remiseAZeroAnnuelle} disabled={!peutGerer} />
                </td>
                <td className="px-3 py-2 font-mono text-slate-600">
                  {formaterNumero({ format: s.format, prefixe: s.prefixe, annee, numero: numeroApercu, longueurNumero: s.longueurNumero })}
                </td>
                <td className="px-3 py-2">
                  {peutGerer && (
                    <Bouton form={idForm} type="submit" variante="secondaire">
                      Enregistrer
                    </Bouton>
                  )}
                </td>
              </tr>
            );
          })}
        </Tableau>
      </Carte>
      <p className="mt-3 text-xs text-slate-500">
        Attention : baisser le « prochain n° » peut créer des doublons avec des documents existants. À faire uniquement avant la mise en service.
      </p>
    </>
  );
}
