-- CreateEnum
CREATE TYPE "TypeCompteTresorerie" AS ENUM ('BANQUE', 'CAISSE', 'MOBILE_MONEY');

-- CreateTable
CREATE TABLE "comptes_tresorerie" (
    "id" SERIAL NOT NULL,
    "libelle" TEXT NOT NULL,
    "type" "TypeCompteTresorerie" NOT NULL DEFAULT 'BANQUE',
    "banque" TEXT,
    "numero_compte" TEXT,
    "solde_initial" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "date_ouverture" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ordre" INTEGER NOT NULL DEFAULT 100,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comptes_tresorerie_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "comptes_tresorerie_libelle_key" ON "comptes_tresorerie"("libelle");

-- Compte par défaut
INSERT INTO "comptes_tresorerie" ("libelle", "type", "ordre") VALUES ('Caisse siège', 'CAISSE', 10) ON CONFLICT ("libelle") DO NOTHING;
