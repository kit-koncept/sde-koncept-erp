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
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          {societe?.logoType ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/societe/logo?v=${societe.logoModifieLe?.getTime() ?? 0}`} alt="SDE Koncept" className="mx-auto mb-3 h-16 max-w-48 object-contain" />
          ) : (
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-amber-600 text-lg font-bold text-white">SK</div>
          )}
          <h1 className="text-xl font-semibold text-slate-900">SDE Koncept</h1>
          <p className="text-sm text-slate-500">Connexion à l&apos;espace de gestion</p>
        </div>

        <Message erreur={texteMessage(erreur)} />

        <form action={seConnecter} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <input type="hidden" name="suite" value={suite ?? "/"} />
          <Champ label="Email" name="email" type="email" autoComplete="email" required autoFocus />
          <Champ label="Mot de passe" name="motDePasse" type="password" autoComplete="current-password" required />
          <Bouton type="submit" className="w-full">
            Se connecter
          </Bouton>
        </form>
      </div>
    </main>
  );
}
