"use client";
// Ouvre la boîte d'impression du navigateur (Imprimer ou Enregistrer en PDF).
export function BoutonImprimer({ libelle = "Imprimer / PDF" }: { libelle?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 print:hidden"
    >
      {libelle}
    </button>
  );
}
