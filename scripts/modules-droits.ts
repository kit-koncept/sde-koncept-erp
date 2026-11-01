// npm run modules:droits — à lancer après l'installation ou la mise à jour d'un module.
import { PrismaClient } from "@prisma/client";
import { MANIFESTES_INSTALLES } from "../src/modules/manifestes.generated";
import { manifesteSocle } from "../src/modules/socle";
import { synchroniserDroits } from "./droits";

const db = new PrismaClient();

synchroniserDroits(db, [manifesteSocle, ...MANIFESTES_INSTALLES])
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
