import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { formaterNumero } from "./numerotation-format";

type Tx = Prisma.TransactionClient;

/**
 * Attribue le prochain numéro d'un type de document (DEVIS, FACTURE…).
 * La ligne du compteur est verrouillée (SELECT … FOR UPDATE) : deux
 * utilisateurs simultanés ne peuvent jamais obtenir le même numéro.
 * À appeler dans la même transaction que la création du document,
 * pour qu'un échec ne "consomme" pas de numéro (pas de trou).
 */
export async function prochainNumeroDocument(
  typeDocument: string,
  tx?: Tx,
  maintenant: Date = new Date(),
): Promise<string> {
  const executer = async (t: Tx) => {
    const lignes = await t.$queryRaw<
      {
        id: number;
        prefixe: string;
        format: string;
        longueur_numero: number;
        prochain_numero: number;
        remise_a_zero_annuelle: boolean;
        annee_courante: number;
      }[]
    >`SELECT id, prefixe, format, longueur_numero, prochain_numero, remise_a_zero_annuelle, annee_courante
      FROM sequences_documents WHERE type_document = ${typeDocument} FOR UPDATE`;

    const seq = lignes[0];
    if (!seq) throw new Error(`Aucune numérotation définie pour « ${typeDocument} ».`);

    const annee = maintenant.getFullYear();
    let numero = seq.prochain_numero;
    if (seq.remise_a_zero_annuelle && seq.annee_courante !== annee) numero = 1;

    await t.sequenceDocument.update({
      where: { id: seq.id },
      data: { prochainNumero: numero + 1, anneeCourante: annee },
    });

    return formaterNumero({
      format: seq.format,
      prefixe: seq.prefixe,
      annee,
      numero,
      longueurNumero: seq.longueur_numero,
    });
  };

  return tx ? executer(tx) : db.$transaction(executer);
}
