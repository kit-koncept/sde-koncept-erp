// Données initiales : société, taxes, numérotation, premier administrateur.
// Relançable sans risque : ne remplace jamais une valeur déjà modifiée.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { synchroniserDroits, synchroniserRoles, synchroniserSequences } from "../scripts/droits";
import { MANIFESTES_INSTALLES } from "../src/modules/manifestes.generated";
import { manifesteSocle } from "../src/modules/socle";

const db = new PrismaClient();
const annee = new Date().getFullYear();

async function main() {
  await synchroniserRoles(db);
  await db.societe.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      raisonSociale: "SDE Koncept",
      pays: "Gabon",
      devise: "XAF",
      associes: "Bruno Ortiz — Serano Bibang",
    },
  });

  // Taux issus du modèle de devis. À confirmer avec le comptable,
  // notamment le "sens" de la TPS (ajoutée ou retenue à la source).
  const taxes = [
    { code: "TVA", libelle: "TVA", taux: 18, assiette: "FOURNITURES", sens: "AJOUTEE", ordre: 10 },
    { code: "CSS", libelle: "CSS", taux: 1, assiette: "FOURNITURES", sens: "AJOUTEE", ordre: 20 },
    { code: "TPS", libelle: "TPS", taux: 9.5, assiette: "PRESTATIONS", sens: "AJOUTEE", ordre: 30 },
  ] as const;
  for (const t of taxes) {
    await db.taxe.upsert({ where: { code: t.code }, update: {}, create: { ...t } });
  }

  const sequences = [
    { typeDocument: "PROSPECT", libelle: "Prospects", prefixe: "PRO" },
    { typeDocument: "CLIENT", libelle: "Clients", prefixe: "CLI" },
    { typeDocument: "FOURNISSEUR", libelle: "Fournisseurs", prefixe: "FOU" },
    { typeDocument: "DEVIS", libelle: "Devis", prefixe: "DEV" },
    { typeDocument: "COMMANDE", libelle: "Commandes clients", prefixe: "CMD" },
    { typeDocument: "ACOMPTE", libelle: "Factures d'acompte", prefixe: "ACP" },
    { typeDocument: "BL", libelle: "Bons de livraison", prefixe: "BL" },
    { typeDocument: "FACTURE", libelle: "Factures", prefixe: "FAC" },
    { typeDocument: "AVOIR", libelle: "Avoirs", prefixe: "AV" },
    { typeDocument: "COMMANDE_FOURNISSEUR", libelle: "Commandes fournisseurs", prefixe: "CF" },
  ];
  for (const s of sequences) {
    // Les fiches tiers ne repartent pas à 1 chaque année.
    const tiers = ["PROSPECT", "CLIENT", "FOURNISSEUR"].includes(s.typeDocument);
    await db.sequenceDocument.upsert({
      where: { typeDocument: s.typeDocument },
      update: {},
      create: {
        ...s,
        anneeCourante: annee,
        format: tiers ? "{PREFIXE}-{NUM}" : "{PREFIXE}-{AAAA}-{NUM}",
        longueurNumero: tiers ? 5 : 4,
        remiseAZeroAnnuelle: !tiers,
      },
    });
  }

  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@sdekoncept.com").toLowerCase();
  const motDePasse = process.env.SEED_ADMIN_PASSWORD ?? "ChangerMoi!2026";
  const existe = await db.utilisateur.findUnique({ where: { email } });
  if (!existe) {
    await db.utilisateur.create({
      data: {
        email,
        nom: "Administrateur",
        role: "ADMIN",
        motDePasseHash: await bcrypt.hash(motDePasse, 12),
        doitChangerMotDePasse: true,
      },
    });
    console.log(`Administrateur créé : ${email} (mot de passe provisoire à changer à la 1re connexion)`);
  }

  await synchroniserDroits(db, [manifesteSocle, ...MANIFESTES_INSTALLES]);
  await synchroniserSequences(db, [manifesteSocle, ...MANIFESTES_INSTALLES]);

  console.log("Données initiales en place.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
