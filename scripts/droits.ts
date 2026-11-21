// Installation / mise à jour des modules : rôles de base, droits, compteurs.
// - Nouvelle permission → créée et attribuée à ses rôles par défaut.
// - Permission existante → libellé mis à jour, attributions laissées telles quelles
//   (l'administrateur a pu les modifier).
// - Rôle de base pas encore initialisé (ex. Secrétariat, Chef de chantier ajoutés
//   en 1.3) → reçoit les droits par défaut de toutes les permissions existantes.
// - Permission qui n'est plus déclarée par aucun module → supprimée.
import type { PrismaClient } from "@prisma/client";
import type { ManifesteModule } from "../packages/noyau/src/modules";
import { PERMISSIONS_RESERVEES, ROLES_DE_BASE, ROLES_TOUS_DROITS } from "../packages/noyau/src/auth/permissions";

/** Libellés des rôles de base (créés s'ils manquent, jamais modifiés ensuite). */
const ROLES_INITIAUX: Record<(typeof ROLES_DE_BASE)[number], { libelle: string; description: string; ordre: number }> = {
  ADMIN: { libelle: "Administrateur", description: "Gestion technique de l'application. Tous les droits, y compris utilisateurs et droits.", ordre: 10 },
  DG: { libelle: "Direction générale (DG)", description: "Direction générale. Tous les droits, y compris utilisateurs et droits.", ordre: 20 },
  DIRECTION: { libelle: "Direction", description: "Autres membres de la direction.", ordre: 30 },
  COMMERCIAL: { libelle: "Commercial", description: "Prospection, clients, devis.", ordre: 40 },
  COMPTABLE: { libelle: "Comptabilité", description: "Factures, règlements, fournisseurs, frais, trésorerie.", ordre: 50 },
  SECRETARIAT: { libelle: "Secrétariat", description: "Accueil, courriers, agenda, saisie des fiches.", ordre: 60 },
  TECHNIQUE: { libelle: "Technique / Chantier", description: "Bureau d'études, suivi technique, stock.", ordre: 70 },
  CHEF_CHANTIER: { libelle: "Chef de chantier", description: "Conduite des chantiers : réunions, avancement, approvisionnements.", ordre: 80 },
  LECTURE: { libelle: "Consultation seule", description: "Consultation uniquement (stagiaire, auditeur…).", ordre: 90 },
};

export async function synchroniserRoles(db: PrismaClient) {
  for (const code of ROLES_DE_BASE) {
    const r = ROLES_INITIAUX[code];
    await db.role.upsert({
      where: { code },
      update: { deBase: true, systeme: ROLES_TOUS_DROITS.includes(code) },
      create: { code, ...r, deBase: true, systeme: ROLES_TOUS_DROITS.includes(code), droitsInitialises: ROLES_TOUS_DROITS.includes(code) },
    });
  }
}

export async function synchroniserDroits(db: PrismaClient, manifestes: ManifesteModule[]) {
  await synchroniserRoles(db);
  const declarees = manifestes.flatMap((m) => m.permissions.map((p) => ({ ...p, module: m.id })));
  const existantes = new Set((await db.permission.findMany({ select: { code: true } })).map((p) => p.code));
  const roles = await db.role.findMany({ select: { code: true, systeme: true, droitsInitialises: true } });
  const rolesConnus = new Set(roles.filter((r) => !r.systeme).map((r) => r.code));
  const aInitialiser = new Set(roles.filter((r) => !r.systeme && !r.droitsInitialises).map((r) => r.code));
  const rolesParDefaut = (p: (typeof declarees)[number]) =>
    PERMISSIONS_RESERVEES.includes(p.code) ? [] : (p.rolesParDefaut as string[]).filter((r) => rolesConnus.has(r));
  let creees = 0;

  for (const p of declarees) {
    if (existantes.has(p.code)) {
      await db.permission.update({ where: { code: p.code }, data: { libelle: p.libelle, module: p.module } });
      // Rôle de base ajouté récemment : on lui applique les droits par défaut.
      const ajouts = rolesParDefaut(p).filter((r) => aInitialiser.has(r));
      if (ajouts.length) {
        await db.droitRole.createMany({ data: ajouts.map((role) => ({ role, permissionCode: p.code })), skipDuplicates: true });
      }
    } else {
      await db.permission.create({
        data: { code: p.code, libelle: p.libelle, module: p.module, droits: { create: rolesParDefaut(p).map((role) => ({ role })) } },
      });
      creees++;
    }
  }
  if (aInitialiser.size) await db.role.updateMany({ where: { code: { in: [...aInitialiser] } }, data: { droitsInitialises: true } });

  // Nettoyage : aucun rôle ni utilisateur ne doit détenir un droit réservé (ADMIN et DG l'ont d'office).
  await db.droitRole.deleteMany({ where: { permissionCode: { in: [...PERMISSIONS_RESERVEES] } } });
  await db.droitUtilisateur.deleteMany({ where: { permissionCode: { in: [...PERMISSIONS_RESERVEES] } } });

  const codes = declarees.map((p) => p.code);
  const { count: supprimees } = await db.permission.deleteMany({ where: { code: { notIn: codes } } });
  console.log(
    `Droits : ${declarees.length} permission(s), ${creees} nouvelle(s), ${supprimees} supprimée(s)` +
      (aInitialiser.size ? ` ; rôle(s) initialisé(s) : ${[...aInitialiser].join(", ")}.` : "."),
  );
}

/** Crée les compteurs de numérotation déclarés par les modules (jamais modifiés s'ils existent). */
export async function synchroniserSequences(db: PrismaClient, manifestes: ManifesteModule[]) {
  const annee = new Date().getFullYear();
  let creees = 0;
  for (const s of manifestes.flatMap((m) => m.sequences ?? [])) {
    const existe = await db.sequenceDocument.findUnique({ where: { typeDocument: s.typeDocument } });
    if (existe) continue;
    await db.sequenceDocument.create({
      data: {
        typeDocument: s.typeDocument,
        libelle: s.libelle,
        prefixe: s.prefixe,
        format: s.format ?? "{PREFIXE}-{AAAA}-{NUM}",
        longueurNumero: s.longueurNumero ?? 4,
        remiseAZeroAnnuelle: s.remiseAZeroAnnuelle ?? true,
        anneeCourante: annee,
      },
    });
    creees++;
  }
  if (creees) console.log(`Numérotation : ${creees} compteur(s) créé(s).`);
}
