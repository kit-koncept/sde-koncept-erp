// Mise en page des documents imprimables (devis, factures, bons…) : en-tête société,
// bloc destinataire, totaux et pied de page. L'impression passe par le navigateur
// (Imprimer → Enregistrer en PDF) : le menu et les boutons sont masqués à l'impression.
import type { ReactNode } from "react";
import type { CalculDocument } from "../documents";
import { formatFCFA } from "../money";

export type SocieteEnTete = {
  raisonSociale: string;
  formeJuridique?: string | null;
  nif?: string | null;
  rccm?: string | null;
  adresse?: string | null;
  boitePostale?: string | null;
  ville?: string | null;
  pays?: string | null;
  telephone?: string | null;
  email?: string | null;
  siteWeb?: string | null;
  logoType?: string | null;
  logoModifieLe?: Date | null;
  banque?: string | null;
  coordonneesBancaires?: string | null;
  associes?: string | null;
  mentionsPiedDePage?: string | null;
};

export function FeuilleDocument({ children }: { children: ReactNode }) {
  return (
    <article className="feuille-document mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-800 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
      {children}
    </article>
  );
}

export function EnTeteDocument({
  societe,
  titre,
  numero,
  infos,
  destinataire,
}: {
  societe: SocieteEnTete | null;
  titre: string;
  numero: string;
  infos: { libelle: string; valeur: ReactNode }[];
  destinataire?: { titre?: string; lignes: (string | null | undefined)[] };
}) {
  const s = societe;
  return (
    <header className="mb-6">
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          {s?.logoType && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/societe/logo?v=${s.logoModifieLe?.getTime() ?? 0}`} alt="" className="h-20 w-20 object-contain" />
          )}
          <div className="text-xs leading-5 text-slate-600">
            <div className="text-base font-bold text-slate-900">
              {s?.raisonSociale ?? "SDE Koncept"}
              {s?.formeJuridique ? ` ${s.formeJuridique}` : ""}
            </div>
            {s?.adresse && <div>{s.adresse}</div>}
            {(s?.boitePostale || s?.ville) && <div>{[s.boitePostale ? `BP ${s.boitePostale}` : null, s.ville, s.pays].filter(Boolean).join(" · ")}</div>}
            {(s?.telephone || s?.email) && <div>{[s.telephone ? `Tél. ${s.telephone}` : null, s.email].filter(Boolean).join(" · ")}</div>}
            {(s?.nif || s?.rccm) && <div>{[s.nif ? `NIF ${s.nif}` : null, s.rccm ? `RCCM ${s.rccm}` : null].filter(Boolean).join(" · ")}</div>}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold uppercase tracking-wide text-amber-700">{titre}</div>
          <div className="font-mono text-base font-semibold">{numero}</div>
          <dl className="mt-2 space-y-0.5 text-xs text-slate-600">
            {infos.map((i) => (
              <div key={i.libelle}>
                <dt className="inline">{i.libelle} : </dt>
                <dd className="inline font-medium text-slate-800">{i.valeur}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {destinataire && (
        <div className="mt-6 ml-auto w-full max-w-sm rounded-md border border-slate-300 p-3">
          {destinataire.titre && <div className="mb-1 text-xs uppercase tracking-wide text-slate-500">{destinataire.titre}</div>}
          {destinataire.lignes.filter(Boolean).map((l, i) => (
            <div key={i} className={i === 0 ? "font-semibold text-slate-900" : "text-slate-700"}>
              {l}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}

type LigneAffichee = {
  reference?: string | null;
  designation: string;
  unite?: string | null;
  quantite: number;
  prixUnitaireHT: number;
  remisePourcent?: number | null;
  montantHT: number;
  titre?: boolean;
};

export function TableauLignes({ lignes, avecPrix = true }: { lignes: LigneAffichee[]; avecPrix?: boolean }) {
  const fmtQ = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 3 });
  const avecRemise = lignes.some((l) => (l.remisePourcent ?? 0) > 0);
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-y border-slate-300 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600 print:bg-slate-100">
          <th className="px-2 py-2">Désignation</th>
          <th className="px-2 py-2">Unité</th>
          <th className="px-2 py-2 text-right">Qté</th>
          {avecPrix && <th className="px-2 py-2 text-right">PU HT</th>}
          {avecPrix && avecRemise && <th className="px-2 py-2 text-right">Rem.</th>}
          {avecPrix && <th className="px-2 py-2 text-right">Montant HT</th>}
        </tr>
      </thead>
      <tbody>
        {lignes.map((l, i) =>
          l.titre ? (
            <tr key={i} className="border-b border-slate-200 bg-amber-50/60 print:bg-transparent">
              <td colSpan={avecPrix ? (avecRemise ? 6 : 5) : 3} className="px-2 py-1.5 font-semibold uppercase">
                {l.designation}
              </td>
            </tr>
          ) : (
            <tr key={i} className="border-b border-slate-100 align-top break-inside-avoid">
              <td className="px-2 py-1.5 whitespace-pre-line">
                {l.reference && <span className="mr-2 font-mono text-xs text-slate-500">{l.reference}</span>}
                {l.designation}
              </td>
              <td className="px-2 py-1.5">{l.unite ?? ""}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{fmtQ(l.quantite)}</td>
              {avecPrix && <td className="px-2 py-1.5 text-right tabular-nums">{formatFCFA(l.prixUnitaireHT, false)}</td>}
              {avecPrix && avecRemise && <td className="px-2 py-1.5 text-right tabular-nums">{l.remisePourcent ? `${l.remisePourcent} %` : ""}</td>}
              {avecPrix && <td className="px-2 py-1.5 text-right font-medium tabular-nums">{formatFCFA(l.montantHT, false)}</td>}
            </tr>
          ),
        )}
      </tbody>
    </table>
  );
}

type TotauxAffiches = Pick<CalculDocument, "totalHT" | "totalTTC" | "netAPayer" | "totalRetenues"> & {
  totalBrutHT?: number;
  remiseGlobale?: number;
  taxes: { code: string; libelle: string; taux: number; sens: string; base: number; montant: number }[];
};

export function BlocTotaux({ totaux, extra = [] }: { totaux: TotauxAffiches; extra?: { libelle: string; montant: number; gras?: boolean }[] }) {
  const L = ({ libelle, montant, gras }: { libelle: string; montant: number; gras?: boolean }) => (
    <div className={`flex justify-between gap-6 px-3 py-1 ${gras ? "border-t border-slate-300 font-bold text-slate-900" : "text-slate-700"}`}>
      <span>{libelle}</span>
      <span className="tabular-nums">{formatFCFA(montant)}</span>
    </div>
  );
  return (
    <div className="mt-4 ml-auto w-full max-w-sm rounded-md border border-slate-300 py-1 text-sm break-inside-avoid">
      {!!totaux.remiseGlobale && totaux.totalBrutHT != null && <L libelle="Total brut HT" montant={totaux.totalBrutHT} />}
      {!!totaux.remiseGlobale && <L libelle="Remise" montant={-totaux.remiseGlobale} />}
      <L libelle="Total HT" montant={totaux.totalHT} gras />
      {totaux.taxes.map((t) => (
        <L key={t.code} libelle={`${t.libelle} ${t.taux.toLocaleString("fr-FR")} %${t.sens === "RETENUE" ? " (retenue à la source)" : ""}`} montant={t.sens === "RETENUE" ? -t.montant : t.montant} />
      ))}
      <L libelle="Total TTC" montant={totaux.totalTTC} gras />
      {totaux.totalRetenues > 0 && <L libelle="Net à payer" montant={totaux.netAPayer} gras />}
      {extra.map((e) => (
        <L key={e.libelle} {...e} />
      ))}
    </div>
  );
}

export function PiedDocument({ societe, mentions }: { societe: SocieteEnTete | null; mentions?: string | null }) {
  return (
    <footer className="mt-8 border-t border-slate-200 pt-3 text-center text-xs leading-5 text-slate-500 break-inside-avoid">
      {mentions && <p className="mb-2 whitespace-pre-line text-left text-slate-700">{mentions}</p>}
      {societe?.banque && (
        <p>
          {societe.banque}
          {societe.coordonneesBancaires ? ` · ${societe.coordonneesBancaires}` : ""}
        </p>
      )}
      {societe?.associes && <p>{societe.associes}</p>}
      {societe?.mentionsPiedDePage && <p className="whitespace-pre-line">{societe.mentionsPiedDePage}</p>}
    </footer>
  );
}

/** Montant en lettres (français), pour « Arrêté la présente facture à la somme de … ». */
export function montantEnLettres(n: number): string {
  const unites = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
  const dizaines = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
  const moinsDeCent = (x: number): string => {
    if (x < 17) return unites[x];
    if (x < 20) return `dix-${unites[x - 10]}`;
    const d = Math.floor(x / 10);
    let u = x % 10;
    if (d === 7 || d === 9) u += 10;
    const base = dizaines[d];
    if (u === 0) return d === 8 ? "quatre-vingts" : base;
    if ((u === 1 || u === 11) && d !== 8 && d !== 9) return `${base} et ${unites[u]}`;
    return `${base}-${u < 17 ? unites[u] : `dix-${unites[u - 10]}`}`;
  };
  const moinsDeMille = (x: number): string => {
    const c = Math.floor(x / 100);
    const r = x % 100;
    const cents = c === 0 ? "" : c === 1 ? "cent" : `${unites[c]} cent${r === 0 ? "s" : ""}`;
    return [cents, r ? moinsDeCent(r) : ""].filter(Boolean).join(" ");
  };
  const v = Math.round(Math.abs(n));
  if (v === 0) return "zéro franc CFA";
  const groupes: [number, string, string][] = [
    [1_000_000_000, "milliard", "milliards"],
    [1_000_000, "million", "millions"],
    [1000, "mille", "mille"],
  ];
  let reste = v;
  const morceaux: string[] = [];
  for (const [valeur, sing, plur] of groupes) {
    const q = Math.floor(reste / valeur);
    reste %= valeur;
    if (!q) continue;
    if (valeur === 1000) morceaux.push(q === 1 ? "mille" : `${moinsDeMille(q).replace(/cents$/, "cent")} mille`);
    else morceaux.push(`${moinsDeMille(q)} ${q > 1 ? plur : sing}`);
  }
  if (reste) morceaux.push(moinsDeMille(reste));
  return `${n < 0 ? "moins " : ""}${morceaux.join(" ")} franc${v > 1 ? "s" : ""} CFA`;
}
