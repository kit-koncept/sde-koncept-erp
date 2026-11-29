import { Badge, Bouton, Carte, Champ, EnTetePage, Liste, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { comptesTresorerie } from "@sdek/noyau/referentiels";
import { texteMessage } from "@sdek/noyau/messages";
import { formatFCFA } from "@sdek/noyau/money";
import { valeurDate, date } from "@sdek/noyau/dates";
import { creerCompte, modifierCompte } from "./actions";

const TYPES = [
  { valeur: "BANQUE", libelle: "Banque" },
  { valeur: "CAISSE", libelle: "Caisse (espèces)" },
  { valeur: "MOBILE_MONEY", libelle: "Mobile money" },
];
const LIBELLE_TYPE: Record<string, string> = { BANQUE: "Banque", CAISSE: "Caisse", MOBILE_MONEY: "Mobile money" };

export default async function PageComptes({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const session = await exigerPermission("parametres.voir");
  const { ok, erreur } = await searchParams;
  const gerer = peut(session, "parametres.gerer");
  const comptes = await comptesTresorerie(false);

  return (
    <>
      <EnTetePage
        titre="Comptes de trésorerie"
        sousTitre="Banques, caisses et comptes mobile money. Chaque encaissement ou paiement est rattaché à l'un d'eux ; le module Trésorerie en calcule les soldes."
      />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <Carte>
        {comptes.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">Aucun compte. Ajoutez au moins une banque et une caisse.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {comptes.map((c) => (
              <li key={c.id} className="py-2">
                <details>
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded px-2 py-1 hover:bg-slate-50">
                    <span className="font-medium text-slate-800">
                      {c.libelle} <Badge>{LIBELLE_TYPE[c.type]}</Badge> {!c.actif && <Badge couleur="rouge">Fermé</Badge>}
                    </span>
                    <span className="text-sm text-slate-500">
                      {[c.banque, c.numeroCompte].filter(Boolean).join(" · ")} · solde d&apos;ouverture {formatFCFA(Number(c.soldeInitial))} au {date(c.dateOuverture)}
                      {gerer && " · Modifier ▸"}
                    </span>
                  </summary>
                  {gerer && (
                    <form action={modifierCompte} className="mt-2 grid gap-3 rounded-md bg-slate-50 p-3 md:grid-cols-4">
                      <input type="hidden" name="id" value={c.id} />
                      <ChampsCompte valeurs={{ ...c, soldeInitial: Number(c.soldeInitial) }} />
                      <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" name="actif" defaultChecked={c.actif} /> Compte ouvert
                      </label>
                      <div className="md:col-span-4">
                        <Bouton type="submit" variante="secondaire">
                          Enregistrer
                        </Bouton>
                      </div>
                    </form>
                  )}
                </details>
              </li>
            ))}
          </ul>
        )}
      </Carte>

      {gerer && (
        <Carte titre="Ajouter un compte" className="mt-6">
          <form action={creerCompte} className="grid gap-3 md:grid-cols-4">
            <ChampsCompte />
            <div className="md:col-span-4">
              <Bouton type="submit">Ajouter</Bouton>
            </div>
          </form>
        </Carte>
      )}
    </>
  );
}

function ChampsCompte({
  valeurs,
}: {
  valeurs?: { libelle: string; type: string; banque: string | null; numeroCompte: string | null; soldeInitial: number; dateOuverture: Date; ordre: number };
}) {
  return (
    <>
      <Champ label="Libellé" name="libelle" required defaultValue={valeurs?.libelle} placeholder="BGFI compte courant, Caisse siège…" />
      <Liste label="Type" name="type" options={TYPES} defaultValue={valeurs?.type ?? "BANQUE"} />
      <Champ label="Banque / opérateur" name="banque" defaultValue={valeurs?.banque ?? ""} placeholder="BGFIBank, UGB, Airtel Money…" />
      <Champ label="N° de compte" name="numeroCompte" defaultValue={valeurs?.numeroCompte ?? ""} />
      <Champ label="Solde d'ouverture (FCFA)" name="soldeInitial" inputMode="numeric" defaultValue={valeurs ? String(valeurs.soldeInitial) : "0"} />
      <Champ label="Date d'ouverture" name="dateOuverture" type="date" defaultValue={valeurDate(valeurs?.dateOuverture ?? new Date())} />
      <Champ label="Ordre" name="ordre" type="number" min={0} defaultValue={valeurs?.ordre ?? 100} />
    </>
  );
}
