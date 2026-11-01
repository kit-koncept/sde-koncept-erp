import { Bouton, Carte, Champ, EnTetePage, Liste, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { formatFCFA } from "@sdek/noyau/money";
import { calculerTotaux } from "@sdek/noyau/taxes";
import { creerTaxe, modifierTaxe } from "./actions";

const ASSIETTES = [
  { valeur: "FOURNITURES", libelle: "Fournitures" },
  { valeur: "PRESTATIONS", libelle: "Prestations / main d'œuvre" },
  { valeur: "TOUT", libelle: "Total HT général" },
];
const SENS = [
  { valeur: "AJOUTEE", libelle: "Ajoutée au total" },
  { valeur: "RETENUE", libelle: "Retenue à la source" },
];

export default async function PageTaxes({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const session = await exigerPermission("parametres.voir");
  const { ok, erreur } = await searchParams;
  const peutGerer = peut(session, "parametres.gerer");
  const taxes = await db.taxe.findMany({ orderBy: [{ ordre: "asc" }, { code: "asc" }] });

  // Exemple de calcul pour vérifier visuellement le paramétrage.
  const exemple = calculerTotaux(
    { fournituresHT: 1_000_000, prestationsHT: 500_000 },
    taxes.map((t) => ({ ...t, taux: Number(t.taux) })),
  );

  return (
    <>
      <EnTetePage
        titre="Taxes"
        sousTitre="Taux utilisés par les devis et factures. Aucun taux n'est écrit dans le code : tout se règle ici."
      />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <div className="space-y-6">
        {taxes.map((t) => (
          <Carte key={t.id}>
            <form action={modifierTaxe} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input type="hidden" name="id" value={t.id} />
              <fieldset disabled={!peutGerer} className="contents">
                <Champ label="Code" name="code" defaultValue={t.code} required />
                <div className="lg:col-span-2">
                  <Champ label="Libellé" name="libelle" defaultValue={t.libelle} required />
                </div>
                <Champ label="Taux (%)" name="taux" defaultValue={String(t.taux).replace(".", ",")} inputMode="decimal" required />
                <Liste label="Assiette" name="assiette" defaultValue={t.assiette} options={ASSIETTES} />
                <Liste label="Sens" name="sens" defaultValue={t.sens} options={SENS} />
                <Champ label="Ordre" name="ordre" type="number" defaultValue={t.ordre} min={0} />
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" name="actif" defaultChecked={t.actif} /> Active
                  </label>
                  {peutGerer && (
                    <Bouton type="submit" variante="secondaire">
                      Enregistrer
                    </Bouton>
                  )}
                </div>
              </fieldset>
            </form>
          </Carte>
        ))}

        {peutGerer && (
          <Carte titre="Ajouter une taxe">
            <form action={creerTaxe} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Champ label="Code" name="code" placeholder="EX: TVA" required />
              <div className="lg:col-span-2">
                <Champ label="Libellé" name="libelle" required />
              </div>
              <Champ label="Taux (%)" name="taux" inputMode="decimal" required />
              <Liste label="Assiette" name="assiette" options={ASSIETTES} />
              <Liste label="Sens" name="sens" options={SENS} />
              <Champ label="Ordre" name="ordre" type="number" defaultValue={10} min={0} />
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input type="checkbox" name="actif" defaultChecked /> Active
                </label>
                <Bouton type="submit">Ajouter</Bouton>
              </div>
            </form>
          </Carte>
        )}

        <Carte titre="Simulation : 1 000 000 FCFA de fournitures + 500 000 FCFA de prestations">
          <dl className="grid max-w-md grid-cols-2 gap-y-1 text-sm">
            <dt className="text-slate-500">Total fournitures HT</dt>
            <dd className="text-right">{formatFCFA(exemple.totalFournituresHT)}</dd>
            <dt className="text-slate-500">Total prestations HT</dt>
            <dd className="text-right">{formatFCFA(exemple.totalPrestationsHT)}</dd>
            {exemple.taxes.map((l) => (
              <div key={l.code} className="contents">
                <dt className="text-slate-500">
                  {l.libelle} {String(l.taux).replace(".", ",")} %{l.sens === "RETENUE" ? " (retenue)" : ""}
                </dt>
                <dd className="text-right">
                  {l.sens === "RETENUE" ? "− " : ""}
                  {formatFCFA(l.montant)}
                </dd>
              </div>
            ))}
            <dt className="font-medium">Total TTC</dt>
            <dd className="text-right font-medium">{formatFCFA(exemple.totalTTC)}</dd>
            <dt className="font-semibold">Net à payer</dt>
            <dd className="text-right font-semibold">{formatFCFA(exemple.netAPayer)}</dd>
          </dl>
        </Carte>
      </div>
    </>
  );
}
