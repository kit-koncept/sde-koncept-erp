import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export type ActionAudit =
  | "CONNEXION"
  | "ECHEC_CONNEXION"
  | "DECONNEXION"
  | "CREATION"
  | "MODIFICATION"
  | "SUPPRESSION"
  | "ACTIVATION"
  | "DESACTIVATION"
  | "CHANGEMENT_MOT_DE_PASSE"
  | "EXPORT"
  | "VALIDATION"
  | "ANNULATION"
  | "TRANSFORMATION"
  | "REGLEMENT";

/** Trace une action. Ne bloque jamais l'action métier en cas d'erreur. */
export async function journaliser(params: {
  utilisateurId?: string | null;
  action: ActionAudit;
  entite: string;
  entiteId?: string | number | null;
  details?: Prisma.InputJsonValue;
}): Promise<void> {
  try {
    await db.journalAudit.create({
      data: {
        utilisateurId: params.utilisateurId ?? null,
        action: params.action,
        entite: params.entite,
        entiteId: params.entiteId != null ? String(params.entiteId) : null,
        details: params.details,
      },
    });
  } catch (e) {
    console.error("[audit] échec d'écriture du journal", e);
  }
}
