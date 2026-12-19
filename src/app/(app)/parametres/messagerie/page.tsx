import { Bouton, Carte, Champ, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { enregistrerMessagerie, testerMessagerie } from "./actions";
import { Prereglages } from "./prereglages";

export default async function PageMessagerie({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string; detail?: string }> }) {
  const session = await exigerPermission("parametres.voir");
  const { ok, erreur, detail } = await searchParams;
  const [m, moi] = await Promise.all([db.messagerie.findUnique({ where: { id: 1 } }), db.utilisateur.findUnique({ where: { id: session.userId }, select: { email: true } })]);
  const modifiable = peut(session, "parametres.gerer");

  return (
    <>
      <EnTetePage titre="Messagerie" sousTitre="La boîte e-mail utilisée par l'application pour envoyer les messages écrits depuis les fiches (clients, prospects, fournisseurs, prestataires)." />
      <Message ok={texteMessage(ok)} erreur={erreur ? `${texteMessage(erreur)}${detail ? ` (${detail})` : ""}` : undefined} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Carte titre={m ? "Boîte d'envoi" : "Configurer la boîte d'envoi"}>
          <form action={enregistrerMessagerie} className="space-y-4">
            <fieldset disabled={!modifiable} className="space-y-4">
              {modifiable && <Prereglages />}
              <div className="grid gap-4 sm:grid-cols-2">
                <Champ label="Nom affiché de l'expéditeur" name="expediteurNom" required defaultValue={m?.expediteurNom ?? "SDE Koncept"} />
                <Champ label="Adresse de l'expéditeur" name="expediteurEmail" type="email" required defaultValue={m?.expediteurEmail ?? ""} placeholder="contact@sdekoncept.com" />
                <Champ label="Serveur d'envoi (SMTP)" name="hote" required defaultValue={m?.hote ?? ""} placeholder="smtp.gmail.com" />
                <div className="grid grid-cols-[1fr_auto] gap-3">
                  <Champ label="Port" name="port" type="number" required defaultValue={m?.port ?? 465} />
                  <label className="block text-[13px] font-semibold text-foreground/80">
                    Sécurité
                    <select name="securise" defaultValue={m && !m.securise ? "starttls" : "ssl"} className="mt-1.5 block rounded-2xl border border-border bg-white px-3.5 py-2.5 text-sm">
                      <option value="ssl">SSL (465)</option>
                      <option value="starttls">STARTTLS (587)</option>
                    </select>
                  </label>
                </div>
                <Champ label="Identifiant de connexion" name="utilisateur" required defaultValue={m?.utilisateur ?? ""} placeholder="souvent l'adresse e-mail" autoComplete="off" />
                <Champ label={m ? "Mot de passe (laisser vide pour ne pas changer)" : "Mot de passe"} name="motDePasse" type="password" autoComplete="new-password" required={!m} />
              </div>
              <p className="text-xs text-muted-foreground">Le mot de passe est enregistré chiffré et n&apos;est jamais réaffiché. Pour Gmail, utilisez un « mot de passe d&apos;application » (compte Google → Sécurité → Validation en deux étapes → Mots de passe des applications).</p>
              {modifiable && <Bouton type="submit">Enregistrer</Bouton>}
            </fieldset>
          </form>
        </Carte>

        <Carte titre="Tester l'envoi">
          {m ? (
            modifiable ? (
              <form action={testerMessagerie} className="space-y-3">
                <Champ label="Envoyer un message de test à" name="a" type="email" required defaultValue={moi?.email ?? ""} />
                <Bouton type="submit" variante="secondaire">Envoyer le test</Bouton>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">Messagerie configurée par la direction.</p>
            )
          ) : (
            <p className="text-sm text-muted-foreground">Enregistrez d&apos;abord la boîte d&apos;envoi.</p>
          )}
        </Carte>
      </div>
    </>
  );
}
