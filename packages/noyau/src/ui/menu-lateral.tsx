"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export type GroupeMenu = {
  id: string;
  nom: string;
  aVenir: boolean;
  liens: { libelle: string; href: string }[];
};

/** Menu latéral : replié derrière un bouton sur mobile, toujours visible sur ordinateur. */
export function MenuLateral({ groupes }: { groupes: GroupeMenu[] }) {
  const [ouvert, setOuvert] = useState(false);
  const chemin = usePathname();
  const classeLien = (href: string) =>
    `block rounded px-3 py-1.5 hover:bg-slate-800 ${chemin === href ? "bg-slate-800 text-white" : "text-slate-200"}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className="mx-3 mb-3 rounded border border-slate-700 px-3 py-1.5 text-sm md:hidden"
      >
        {ouvert ? "Fermer le menu" : "☰ Menu"}
      </button>
      <nav className={`${ouvert ? "block" : "hidden"} space-y-5 px-3 pb-6 text-sm md:block`} onClick={() => setOuvert(false)}>
        <Link href="/" className={classeLien("/")}>
          Tableau de bord
        </Link>
        {groupes.map((g) => (
          <div key={g.id}>
            <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {g.nom}
              {g.aVenir && <span className="ml-2 normal-case text-slate-600">(à venir)</span>}
            </div>
            {g.liens.map((l) => (
              <Link key={l.href} href={l.href} className={classeLien(l.href)}>
                {l.libelle}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}
