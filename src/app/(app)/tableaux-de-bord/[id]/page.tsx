// Un tableau de bord : sélecteur de période + indicateurs fournis par les modules installés.
import { notFound } from "next/navigation";
import { Carte, EnTetePage } from "@sdek/noyau/ui";
import { SelecteurPeriode } from "@sdek/noyau/ui/periode";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { lirePeriode } from "@sdek/noyau/periodes";
import { permissionTableau, tableauDeBord } from "@sdek/noyau/tableaux-de-bord";
import { CATALOGUE } from "@/modules/catalogue";
import { indicateursDuTableau, moduleInstalle } from "@/modules/registry";

const LARGEUR = { 1: "lg:col-span-1", 2: "lg:col-span-2", 3: "lg:col-span-3" } as const;

export default async function PageTableauDeBord({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const tableau = tableauDeBord(id);
  if (!tableau) notFound();
  const session = await exigerPermission(permissionTableau(tableau.id));
  const periode = lirePeriode(await searchParams);

  const indicateurs = indicateursDuTableau(tableau.id).filter((i) => peut(session, i.permission));
  const aVenir = tableau.alimentePar.filter((m) => !moduleInstalle(m)).map((m) => CATALOGUE.find((c) => c.id === m)?.nom ?? m);

  return (
    <>
      <EnTetePage
        titre={`Tableau de bord ${tableau.titre}`}
        sousTitre={tableau.description}
      />
      <SelecteurPeriode periode={periode} base={`/tableaux-de-bord/${tableau.id}`} />

      {indicateurs.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {indicateurs.map(({ Composant, ...i }) => (
            <Carte key={`${i.module}.${i.id}`} titre={i.titre} className={LARGEUR[i.largeur ?? 1]}>
              <Composant periode={periode} session={session} />
            </Carte>
          ))}
        </div>
      ) : (
        <Carte>
          <p className="text-sm text-slate-600">Aucun indicateur pour l&apos;instant.</p>
        </Carte>
      )}

      {aVenir.length > 0 && (
        <p className="mt-6 text-sm text-slate-500">
          Ce tableau s&apos;enrichira avec les modules à venir : {aVenir.join(", ")}.
        </p>
      )}
    </>
  );
}
