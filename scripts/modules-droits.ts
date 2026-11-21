// npm run modules:droits — à lancer après l'installation ou la mise à jour d'un module
// (enregistre les droits et crée les compteurs de numérotation des modules).
import { PrismaClient } from "@prisma/client";
import { MANIFESTES_INSTALLES } from "../src/modules/manifestes.generated";
import { manifesteSocle } from "../src/modules/socle";
import { synchroniserDroits, synchroniserSequences } from "./droits";

const db = new PrismaClient();

// Installation / mise à jour des modules : droits et compteurs de numérotation.
const manifestes = [manifesteSocle, ...MANIFESTES_INSTALLES];
synchroniserDroits(db, manifestes)
  .then(() => synchroniserSequences(db, manifestes))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
