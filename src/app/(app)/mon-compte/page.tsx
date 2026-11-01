import { Bouton, Carte, Champ, EnTetePage, Message } from "@sdek/noyau/ui";
import { exigerSession } from "@sdek/noyau/auth/current-user";
import { LIBELLES_ROLES, type RoleCode } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { changerMonMotDePasse } from "./actions";

export default async function PageMonCompte({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erreur?: string; premiere?: string }>;
}) {
  const session = await exigerSession();
  const { ok, erreur, premiere } = await searchParams;
  const u = await db.utilisateur.findUniqueOrThrow({ where: { id: session.userId } });

  return (
    <>
      <EnTetePage titre="Mon compte" sousTitre={`${u.nom} · ${u.email} · ${LIBELLES_ROLES[u.role as RoleCode]}`} />
      {premiere && u.doitChangerMotDePasse && (
        <Message erreur="Votre mot de passe est provisoire : choisissez-en un nouveau pour accéder à l'application." />
      )}
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <Carte titre="Changer mon mot de passe" className="max-w-md">
        <form action={changerMonMotDePasse} className="space-y-4">
          <Champ label="Mot de passe actuel" name="actuel" type="password" autoComplete="current-password" required />
          <Champ label="Nouveau mot de passe" name="nouveau" type="password" autoComplete="new-password" required aide="8 caractères min., une lettre et un chiffre." />
          <Champ label="Confirmer le nouveau mot de passe" name="confirmation" type="password" autoComplete="new-password" required />
          <Bouton type="submit">Changer le mot de passe</Bouton>
        </form>
      </Carte>
    </>
  );
}
