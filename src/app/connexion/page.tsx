import { Bouton, Champ, Message } from "@sdek/noyau/ui";
import { texteMessage } from "@sdek/noyau/messages";
import { db } from "@sdek/noyau/db";
import { seConnecter } from "./actions";

export default async function PageConnexion({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; suite?: string }>;
}) {
  const { erreur, suite } = await searchParams;
  const societe = await db.societe.findUnique({ where: { id: 1 }, select: { logoType: true, logoModifieLe: true } }).catch(() => null);

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-amber-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 font-bold">SK</div>
          <span className="text-lg font-semibold">SDE Koncept</span>
        </div>
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">Pilotez vos clients, vos ventes,<br />vos chantiers et votre trésorerie.</h2>
          <p className="mt-3 max-w-md text-slate-400">Une seule plateforme pour toute l&apos;activité : du devis au chantier, de la facture à l&apos;encaissement.</p>
        </div>
        <p className="relative text-xs text-slate-500">Libreville · Gabon</p>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:text-left">
            {societe?.logoType ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/societe/logo?v=${societe.logoModifieLe?.getTime() ?? 0}`} alt="SDE Koncept" className="mx-auto mb-4 h-16 max-w-48 object-contain lg:mx-0" />
            ) : (
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-lg font-bold text-white shadow lg:hidden">SK</div>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Connexion</h1>
            <p className="mt-1 text-sm text-slate-500">Accédez à votre espace de gestion.</p>
          </div>

          <Message erreur={texteMessage(erreur)} />

          <form action={seConnecter} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <input type="hidden" name="suite" value={suite ?? "/"} />
            <Champ label="Email" name="email" type="email" autoComplete="email" required autoFocus />
            <Champ label="Mot de passe" name="motDePasse" type="password" autoComplete="current-password" required />
            <Bouton type="submit" className="w-full">
              Se connecter
            </Bouton>
          </form>
        </div>
      </div>
    </main>
  );
}
