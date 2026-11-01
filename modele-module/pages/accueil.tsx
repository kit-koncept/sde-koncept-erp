import { Carte, EnTetePage } from "@sdek/noyau/ui";
import type { PropsPageModule } from "@sdek/noyau/modules";

export default async function PageAccueil({ session }: PropsPageModule) {
  return (
    <>
      <EnTetePage titre="__NOM__" sousTitre="__DESCRIPTION__" />
      <Carte>Bienvenue {session.nom}. Ce module est en cours de construction.</Carte>
    </>
  );
}
