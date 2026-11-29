"use client";
// Éditeur des lignes d'un document (devis, commande, facture, achat…).
// Les lignes sont envoyées au serveur dans un champ caché JSON (name="lignes"),
// relues avec lireLignes() puis recalculées côté serveur (le serveur fait foi).
import { useId, useMemo, useRef, useState } from "react";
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

  const champ = "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-lavande focus:outline-none focus:ring-4 focus:ring-lavande/20";
  const grille = "md:grid md:grid-cols-[minmax(0,1fr)_5.5rem_5rem_8rem_5rem_8rem_5.5rem] md:items-start md:gap-2";
  const etiquette = "mb-1 block text-[11px] font-semibold text-muted-foreground md:hidden";

  return (
    <div>
      <input type="hidden" name="lignes" value={JSON.stringify(saisies)} />
      {avecRemiseGlobale && <input type="hidden" name="remiseGlobale" value={String(nombre(remise))} />}

      <div className={`hidden px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground ${grille}`}>
        <span>Désignation</span>
        <span className="text-right">Quantité</span>
        <span>Unité</span>
        <span className="text-right">{libellePrix}</span>
        <span className="text-right">Remise %</span>
        <span className="text-right">Montant HT</span>
        <span />
      </div>

      <ul className="space-y-2">
        {lignes.map((l, i) =>
          l.titre ? (
            <li key={l.cle} className="flex items-center gap-2 rounded-2xl bg-accent/60 p-2">
              <input aria-label="Titre de section" className={`${champ} font-bold`} value={l.designation} placeholder="Titre de section (ex. LOT 1 — GROS ŒUVRE)" onChange={(e) => maj(l.cle, { designation: e.target.value })} />
              <Actions i={i} n={lignes.length} deplacer={deplacer} supprimer={() => setLignes((ls) => ls.filter((x) => x.cle !== l.cle))} />
            </li>
          ) : (
            <li key={l.cle} className={`rounded-2xl bg-muted p-3 md:bg-transparent md:p-1 ${grille}`}>
              <div className="min-w-0">
                <span className={etiquette}>Désignation</span>
                <Designation ligne={l} articles={articles} champ={champ} changer={(c) => maj(l.cle, c)} />
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 px-0.5 text-xs">
                  {l.articleId ? (
                    <span className="rounded-full bg-white px-2 py-0.5 text-muted-foreground ring-1 ring-border">
                      {l.reference} · {NATURES_LIGNE[l.nature]}
                    </span>
                  ) : (
                    (Object.entries(NATURES_LIGNE) as [NatureLigne, string][]).map(([k, v]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => maj(l.cle, { nature: k })}
                        className={`rounded-full px-2.5 py-0.5 font-medium transition ${l.nature === k ? "bg-primary text-white" : "bg-white text-muted-foreground ring-1 ring-border hover:text-foreground"}`}
                      >
                        {v}
                      </button>
                    ))
                  )}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:contents">
                <label className="block md:mt-0">
                  <span className={etiquette}>Quantité</span>
                  <input aria-label="Quantité" inputMode="decimal" className={`${champ} text-right`} value={l.quantite} onChange={(e) => maj(l.cle, { quantite: e.target.value })} />
                </label>
                <label className="block">
                  <span className={etiquette}>Unité</span>
                  <input aria-label="Unité" className={champ} value={l.unite} onChange={(e) => maj(l.cle, { unite: e.target.value })} />
                </label>
                <label className="block">
                  <span className={etiquette}>{libellePrix}</span>
                  <input aria-label="Prix unitaire" inputMode="numeric" placeholder="0" className={`${champ} text-right`} value={l.prixUnitaireHT} onChange={(e) => maj(l.cle, { prixUnitaireHT: e.target.value })} />
                </label>
                <label className="block">
                  <span className={etiquette}>Remise %</span>
                  <input aria-label="Remise %" inputMode="decimal" placeholder="—" className={`${champ} text-right`} value={l.remisePourcent} onChange={(e) => maj(l.cle, { remisePourcent: e.target.value })} />
                </label>
              </div>
              <div className="mt-3 flex items-center justify-between md:mt-0 md:contents">
                <span className="text-sm font-bold tabular-nums text-foreground md:block md:py-2 md:text-right">
                  <span className="mr-2 text-xs font-medium text-muted-foreground md:hidden">Montant HT</span>
                  {formatFCFA(calcul.lignes[i]?.montantHT ?? 0, false)}
                </span>
                <Actions i={i} n={lignes.length} deplacer={deplacer} supprimer={() => setLignes((ls) => (ls.length > 1 ? ls.filter((x) => x.cle !== l.cle) : ls))} />
              </div>
            </li>
          ),
        )}
      </ul>

      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setLignes((ls) => [...ls, vers({})])} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90">
            + Ajouter une ligne
          </button>
          <button type="button" onClick={() => setLignes((ls) => [...ls, vers({ titre: true, designation: "" })])} className="rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-foreground shadow-sm hover:bg-muted">
            + Titre de section
          </button>
        </div>

        <div className="w-full space-y-1.5 rounded-2xl bg-muted p-4 text-sm lg:max-w-sm">
          {avecRemiseGlobale && (
            <>
              <Ligne libelle="Total brut HT" montant={calcul.totalBrutHT} />
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`${idListe}-remise`} className="text-muted-foreground">
                  Remise globale %
                </label>
                <input id={`${idListe}-remise`} inputMode="decimal" placeholder="0" className={`${champ} w-24 text-right`} value={remise} onChange={(e) => setRemise(e.target.value)} />
              </div>
              {calcul.remiseGlobale > 0 && <Ligne libelle="Remise" montant={-calcul.remiseGlobale} />}
            </>
          )}
          <Ligne libelle="Total HT" montant={calcul.totalHT} gras />
          {calcul.taxes.map((t) => (
            <Ligne key={t.code} libelle={`${t.libelle} ${t.taux} %${t.sens === "RETENUE" ? " (retenue)" : ""}`} montant={t.sens === "RETENUE" ? -t.montant : t.montant} />
          ))}
          <div className="!mt-3 flex items-baseline justify-between gap-4 rounded-xl bg-primary px-3 py-2.5 text-white">
            <span className="font-semibold">Total TTC</span>
            <span className="text-lg font-bold tabular-nums">{formatFCFA(calcul.totalTTC)}</span>
          </div>
          {calcul.totalRetenues > 0 && <Ligne libelle="Net à payer" montant={calcul.netAPayer} gras />}
        </div>
      </div>
    </div>
  );
}

/** Désignation : texte libre ou recherche dans le catalogue (un seul champ). */
function Designation({ ligne, articles, champ, changer }: { ligne: LigneEdition; articles: ArticleCatalogue[]; champ: string; changer: (c: Partial<LigneEdition>) => void }) {
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const q = ligne.designation.trim().toLowerCase();
  const proposes = useMemo(() => (articles.length ? (q ? articles.filter((a) => `${a.reference} ${a.designation}`.toLowerCase().includes(q)) : articles).slice(0, 8) : []), [articles, q]);
  return (
    <div ref={zone} className="relative" onBlur={(e) => !zone.current?.contains(e.relatedTarget as Node) && setOuvert(false)}>
      <textarea
        aria-label="Désignation"
        rows={1}
        className={`${champ} min-h-[40px] resize-y`}
        value={ligne.designation}
        placeholder={articles.length ? "Rechercher dans le catalogue ou saisir librement…" : "Désignation"}
        onFocus={() => setOuvert(true)}
        onChange={(e) => {
          changer({ designation: e.target.value, ...(ligne.articleId ? { articleId: null, reference: "", coutUnitaire: null } : {}) });
          setOuvert(true);
        }}
      />
      {ouvert && proposes.length > 0 && !ligne.articleId && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full min-w-72 overflow-auto rounded-2xl border border-border bg-white p-1.5 shadow-lg">
          {proposes.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => {
                  changer({ articleId: a.id, reference: a.reference, designation: a.designation, nature: a.nature, unite: a.unite, prixUnitaireHT: String(a.prix), coutUnitaire: a.cout ?? null });
                  setOuvert(false);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-foreground">{a.designation}</span>
                  <span className="block text-xs text-muted-foreground">
                    {a.reference} · {a.unite}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">{formatFCFA(a.prix)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Ligne({ libelle, montant, gras }: { libelle: string; montant: number; gras?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${gras ? "border-t border-border pt-1.5 font-semibold text-foreground" : "text-muted-foreground"}`}>
      <span>{libelle}</span>
      <span className="tabular-nums">{formatFCFA(montant)}</span>
    </div>
  );
}

function Actions({ i, n, deplacer, supprimer }: { i: number; n: number; deplacer: (i: number, s: -1 | 1) => void; supprimer: () => void }) {
  const b = "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-white hover:text-foreground disabled:opacity-30";
  return (
    <div className="flex shrink-0 items-center justify-end gap-0.5 md:pt-1">
      <button type="button" className={b} onClick={() => deplacer(i, -1)} disabled={i === 0} aria-label="Monter">
        ↑
      </button>
      <button type="button" className={b} onClick={() => deplacer(i, 1)} disabled={i === n - 1} aria-label="Descendre">
        ↓
      </button>
      <button type="button" className={`${b} hover:!text-red-600`} onClick={supprimer} aria-label="Supprimer la ligne">
        ✕
      </button>
    </div>
  );
}
