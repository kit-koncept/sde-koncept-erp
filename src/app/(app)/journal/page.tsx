import Link from "next/link";
import { Carte, EnTetePage, Tableau } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { db } from "@sdek/noyau/db";

const PAR_PAGE = 50;
const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium", timeZone: "Africa/Libreville" });

export default async function PageJournal({ searchParams }: { searchParams: Promise<{ page?: string; entite?: string }> }) {
  await exigerPermission("journal.voir");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const where = params.entite ? { entite: params.entite } : {};

  const [lignes, total] = await Promise.all([
    db.journalAudit.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * PAR_PAGE,
      take: PAR_PAGE,
      include: { utilisateur: { select: { nom: true } } },
    }),
    db.journalAudit.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAR_PAGE));
  const lien = (p: number) => `/journal?page=${p}${params.entite ? `&entite=${encodeURIComponent(params.entite)}` : ""}`;

  return (
    <>
      <EnTetePage titre="Journal d'activité" sousTitre={`${total} opération(s) enregistrée(s)${params.entite ? ` · filtre : ${params.entite}` : ""}`} />
      <Carte>
        <Tableau entetes={["Date", "Utilisateur", "Action", "Élément", "Détails"]}>
          {lignes.map((l) => (
            <tr key={l.id}>
              <td className="whitespace-nowrap px-3 py-2 text-slate-600">{dateFr.format(l.date)}</td>
              <td className="px-3 py-2">{l.utilisateur?.nom ?? "—"}</td>
              <td className="px-3 py-2 font-medium">{l.action}</td>
              <td className="px-3 py-2">
                <Link href={`/journal?entite=${encodeURIComponent(l.entite)}`} className="text-amber-700 hover:underline">
                  {l.entite}
                </Link>
                {l.entiteId ? <span className="text-slate-400"> #{l.entiteId.slice(0, 8)}</span> : null}
              </td>
              <td className="max-w-md truncate px-3 py-2 font-mono text-xs text-slate-500" title={l.details ? JSON.stringify(l.details) : ""}>
                {l.details ? JSON.stringify(l.details) : ""}
              </td>
            </tr>
          ))}
        </Tableau>
        <div className="mt-4 flex justify-between text-sm">
          {page > 1 ? <Link href={lien(page - 1)} className="text-amber-700 hover:underline">← Plus récent</Link> : <span />}
          <span className="text-slate-500">Page {page} / {pages}</span>
          {page < pages ? <Link href={lien(page + 1)} className="text-amber-700 hover:underline">Plus ancien →</Link> : <span />}
        </div>
      </Carte>
    </>
  );
}
