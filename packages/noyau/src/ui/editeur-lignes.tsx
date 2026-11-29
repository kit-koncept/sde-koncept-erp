"use client";
// Éditeur des lignes d'un document (devis, commande, facture, achat…).
// Les lignes sont envoyées au serveur dans un champ caché JSON (name="lignes"),
// relues avec lireLignes() puis recalculées côté serveur (le serveur fait foi).
import { useId, useMemo, useState } from "react";
import { calculerDocument, NATURES_LIGNE, type LigneSaisie, type NatureLigne } from "../documents";
import { formatFCFA } from "../money";
import type { TaxeParam } from "../taxes";

export type ArticleCatalogue = {
  id: number;
  reference: string;
  designation: string;
  nature: NatureLigne;
  unite: string;
  prix: number;
  cout?: number | null;
};

type LigneEdition = {
  cle: number;
  articleId: number | null;
  reference: string;
  designation: string;
  nature: NatureLigne;
  unite: string;
  quantite: string;
  prixUnitaireHT: string;
  remisePourcent: string;
  coutUnitaire: number | null;
  titre: boolean;
};

const nombre = (v: string) => {
  const n = Number(v.replace(/[\s  ]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

let compteur = 0;
const vers = (l: Partial<LigneSaisie>): LigneEdition => ({
  cle: ++compteur,
  articleId: l.articleId ?? null,
  reference: l.reference ?? "",
  designation: l.designation ?? "",
  nature: l.nature ?? "FOURNITURE",
  unite: l.unite ?? "u",
  quantite: l.quantite != null ? String(l.quantite) : "1",
  prixUnitaireHT: l.prixUnitaireHT != null ? String(l.prixUnitaireHT) : "",
  remisePourcent: l.remisePourcent ? String(l.remisePourcent) : "",
  coutUnitaire: l.coutUnitaire ?? null,
  titre: !!l.titre,
});

export function EditeurLignes({
  lignesInitiales = [],
  articles = [],
  taxes,
  remiseGlobaleInitiale = 0,
  avecRemiseGlobale = true,
  libellePrix = "PU HT",
}: {
  lignesInitiales?: Partial<LigneSaisie>[];
  articles?: ArticleCatalogue[];
  taxes: TaxeParam[];
  remiseGlobaleInitiale?: number;
  avecRemiseGlobale?: boolean;
  libellePrix?: string;
}) {
  const idListe = useId();
  const [lignes, setLignes] = useState<LigneEdition[]>(() => (lignesInitiales.length ? lignesInitiales.map(vers) : [vers({})]));
  const [remise, setRemise] = useState(remiseGlobaleInitiale ? String(remiseGlobaleInitiale) : "");

  const saisies: LigneSaisie[] = lignes.map((l) => ({
    articleId: l.articleId,
    reference: l.reference || null,
    designation: l.designation,
    nature: l.nature,
    unite: l.unite || null,
    quantite: nombre(l.quantite),
    prixUnitaireHT: Math.round(nombre(l.prixUnitaireHT)),
    remisePourcent: nombre(l.remisePourcent),
    coutUnitaire: l.coutUnitaire,
    titre: l.titre,
  }));
  const calcul = useMemo(() => calculerDocument(saisies, taxes, nombre(remise)), [JSON.stringify(saisies), remise, taxes]); // eslint-disable-line react-hooks/exhaustive-deps

  const maj = (cle: number, champs: Partial<LigneEdition>) => setLignes((ls) => ls.map((l) => (l.cle === cle ? { ...l, ...champs } : l)));
  const deplacer = (i: number, sens: -1 | 1) =>
    setLignes((ls) => {
      const j = i + sens;
      if (j < 0 || j >= ls.length) return ls;
      const copie = [...ls];
      [copie[i], copie[j]] = [copie[j], copie[i]];
      return copie;
    });

  const choisirArticle = (cle: number, texte: string) => {
    const a = articles.find((x) => `${x.reference} — ${x.designation}` === texte || x.reference === texte);
    if (!a) return;
    maj(cle, {
      articleId: a.id,
      reference: a.reference,
      designation: a.designation,
      nature: a.nature,
      unite: a.unite,
      prixUnitaireHT: String(a.prix),
      coutUnitaire: a.cout ?? null,
    });
  };

  const champ = "w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm focus:border-amber-500 focus:outline-none";

  return (
    <div>
      <input type="hidden" name="lignes" value={JSON.stringify(saisies)} />
      {avecRemiseGlobale && <input type="hidden" name="remiseGlobale" value={String(nombre(remise))} />}
      {articles.length > 0 && (
        <datalist id={idListe}>
          {articles.map((a) => (
            <option key={a.id} value={`${a.reference} — ${a.designation}`} />
          ))}
        </datalist>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-2 py-2">Désignation</th>
              <th className="px-2 py-2">Nature</th>
              <th className="px-2 py-2">Unité</th>
              <th className="px-2 py-2 text-right">Qté</th>
              <th className="px-2 py-2 text-right">{libellePrix}</th>
              <th className="px-2 py-2 text-right">Rem. %</th>
              <th className="px-2 py-2 text-right">Montant HT</th>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lignes.map((l, i) =>
              l.titre ? (
                <tr key={l.cle} className="bg-amber-50/50">
                  <td colSpan={7} className="px-2 py-1.5">
                    <input
                      aria-label="Titre de section"
                      className={`${champ} font-semibold`}
                      value={l.designation}
                      placeholder="Titre de section (ex. LOT 1 — GROS ŒUVRE)"
                      onChange={(e) => maj(l.cle, { designation: e.target.value })}
                    />
                  </td>
                  <Actions i={i} n={lignes.length} deplacer={deplacer} supprimer={() => setLignes((ls) => ls.filter((x) => x.cle !== l.cle))} />
                </tr>
              ) : (
                <tr key={l.cle} className="align-top">
                  <td className="min-w-72 px-2 py-1.5">
                    <textarea
                      aria-label="Désignation"
                      rows={1}
                      className={champ}
                      value={l.designation}
                      placeholder="Désignation"
                      onChange={(e) => maj(l.cle, { designation: e.target.value })}
                    />
                    {articles.length > 0 && (
                      <input
                        aria-label="Article du catalogue"
                        className={`${champ} mt-1 text-xs`}
                        list={idListe}
                        placeholder="Choisir dans le catalogue…"
                        defaultValue={l.reference}
                        onChange={(e) => choisirArticle(l.cle, e.target.value)}
                      />
                    )}
                  </td>
                  <td className="px-2 py-1.5">
                    <select aria-label="Nature" className={champ} value={l.nature} onChange={(e) => maj(l.cle, { nature: e.target.value as NatureLigne })}>
                      {Object.entries(NATURES_LIGNE).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="w-20 px-2 py-1.5">
                    <input aria-label="Unité" className={champ} value={l.unite} onChange={(e) => maj(l.cle, { unite: e.target.value })} />
                  </td>
                  <td className="w-24 px-2 py-1.5">
                    <input aria-label="Quantité" inputMode="decimal" className={`${champ} text-right`} value={l.quantite} onChange={(e) => maj(l.cle, { quantite: e.target.value })} />
                  </td>
                  <td className="w-32 px-2 py-1.5">
                    <input aria-label="Prix unitaire" inputMode="numeric" className={`${champ} text-right`} value={l.prixUnitaireHT} onChange={(e) => maj(l.cle, { prixUnitaireHT: e.target.value })} />
                  </td>
                  <td className="w-20 px-2 py-1.5">
                    <input aria-label="Remise %" inputMode="decimal" className={`${champ} text-right`} value={l.remisePourcent} onChange={(e) => maj(l.cle, { remisePourcent: e.target.value })} />
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-right font-medium tabular-nums">{formatFCFA(calcul.lignes[i]?.montantHT ?? 0, false)}</td>
                  <Actions i={i} n={lignes.length} deplacer={deplacer} supprimer={() => setLignes((ls) => (ls.length > 1 ? ls.filter((x) => x.cle !== l.cle) : ls))} />
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setLignes((ls) => [...ls, vers({})])} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
          + Ajouter une ligne
        </button>
        <button type="button" onClick={() => setLignes((ls) => [...ls, vers({ titre: true, designation: "" })])} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
          + Titre de section
        </button>
      </div>

      <div className="mt-4 ml-auto max-w-sm space-y-1 text-sm">
        {avecRemiseGlobale && (
          <>
            <Ligne libelle="Total brut HT" montant={calcul.totalBrutHT} />
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${idListe}-remise`} className="text-slate-600">
                Remise globale %
              </label>
              <input id={`${idListe}-remise`} inputMode="decimal" className={`${champ} w-20 text-right`} value={remise} onChange={(e) => setRemise(e.target.value)} />
            </div>
            {calcul.remiseGlobale > 0 && <Ligne libelle="Remise" montant={-calcul.remiseGlobale} />}
          </>
        )}
        <Ligne libelle="Total HT" montant={calcul.totalHT} gras />
        {calcul.taxes.map((t) => (
          <Ligne key={t.code} libelle={`${t.libelle} ${t.taux} %${t.sens === "RETENUE" ? " (retenue)" : ""}`} montant={t.sens === "RETENUE" ? -t.montant : t.montant} />
        ))}
        <Ligne libelle="Total TTC" montant={calcul.totalTTC} gras />
        {calcul.totalRetenues > 0 && <Ligne libelle="Net à payer" montant={calcul.netAPayer} gras />}
      </div>
    </div>
  );
}

function Ligne({ libelle, montant, gras }: { libelle: string; montant: number; gras?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${gras ? "border-t border-slate-200 pt-1 font-semibold text-slate-900" : "text-slate-600"}`}>
      <span>{libelle}</span>
      <span className="tabular-nums">{formatFCFA(montant)}</span>
    </div>
  );
}

function Actions({ i, n, deplacer, supprimer }: { i: number; n: number; deplacer: (i: number, s: -1 | 1) => void; supprimer: () => void }) {
  const b = "rounded px-1.5 py-0.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30";
  return (
    <td className="whitespace-nowrap px-1 py-1.5 text-right">
      <button type="button" className={b} onClick={() => deplacer(i, -1)} disabled={i === 0} aria-label="Monter">
        ↑
      </button>
      <button type="button" className={b} onClick={() => deplacer(i, 1)} disabled={i === n - 1} aria-label="Descendre">
        ↓
      </button>
      <button type="button" className={`${b} text-red-600`} onClick={supprimer} aria-label="Supprimer la ligne">
        ✕
      </button>
    </td>
  );
}
