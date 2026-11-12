import Link from "next/link";
import { redirect } from "next/navigation";
import { EnTetePage } from "@sdek/noyau/ui";
import { exigerSession } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { TABLEAUX_DE_BORD, permissionTableau } from "@sdek/noyau/tableaux-de-bord";
import { indicateursDuTableau } from "@/modules/registry";

export default async function PageTableauxDeBord() {
  const session = await exigerSession();
  const accessibles = TABLEAUX_DE_BORD.filter((t) => peut(session, permissionTableau(t.id)));
  if (accessibles.length === 0) redirect("/?erreur=acces-refuse");

  return (
    <>
      <EnTetePage titre="Tableaux de bord" sousTitre="Choisissez un tableau. Chacun s'analyse par jour, semaine, mois, trimestre, semestre, année ou dates libres." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accessibles.map((t) => {
          const nb = indicateursDuTableau(t.id).length;
          return (
            <li key={t.id}>
              <Link href={`/tableaux-de-bord/${t.id}`} className="block h-full rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:border-amber-400">
                <div className="text-lg font-semibold text-slate-900">{t.titre}</div>
                <p className="mt-1 text-sm text-slate-600">{t.description}</p>
                <p className="mt-3 text-xs text-slate-400">{nb > 0 ? `${nb} indicateur(s) disponible(s)` : "Indicateurs à venir avec les prochains modules"}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
