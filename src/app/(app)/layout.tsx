import { Coque } from "@sdek/noyau/ui/coque";
import { exigerSession } from "@sdek/noyau/auth/current-user";
import { db } from "@sdek/noyau/db";
import { peut } from "@sdek/noyau/auth/permissions";
import { construireMenu } from "@/modules/navigation";
import { moduleInstalle } from "@/modules/registry";
import { seDeconnecter } from "../connexion/actions";

export default async function LayoutApplication({ children }: { children: React.ReactNode }) {
  const session = await exigerSession();
  const societe = await db.societe.findUnique({ where: { id: 1 }, select: { raisonSociale: true, logoType: true, logoModifieLe: true } });

  return (
    <Coque
      espaces={construireMenu(session)}
      societe={{
        nom: societe?.raisonSociale ?? "SDE Koncept",
        logo: societe?.logoType ? `/api/societe/logo?v=${societe.logoModifieLe?.getTime() ?? 0}` : null,
      }}
      utilisateur={{ nom: session.nom, role: session.roleLibelle }}
      deconnexion={seDeconnecter}
      agenda={moduleInstalle("agenda") && peut(session, "agenda.voir") ? "/agenda" : null}
    >
      {children}
    </Coque>
  );
}
