-- CreateEnum
CREATE TYPE "TresorerieSens" AS ENUM ('ENTREE', 'SORTIE');

-- CreateEnum
CREATE TYPE "TresorerieNature" AS ENUM ('APPORT', 'EMPRUNT', 'REMBOURSEMENT', 'TAXES', 'SUBVENTION', 'CAUTION', 'AUTRE');

-- CreateTable
CREATE TABLE "tresorerie_operations" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "compte_id" INTEGER NOT NULL,
    "sens" "TresorerieSens" NOT NULL,
    "nature" "TresorerieNature" NOT NULL DEFAULT 'AUTRE',
    "montant" DECIMAL(14,0) NOT NULL,
    "libelle" TEXT NOT NULL,
    "reference" TEXT,
    "prevue" BOOLEAN NOT NULL DEFAULT false,
    "par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tresorerie_operations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tresorerie_virements" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "compte_source_id" INTEGER NOT NULL,
    "compte_destination_id" INTEGER NOT NULL,
    "montant" DECIMAL(14,0) NOT NULL,
    "frais" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "libelle" TEXT,
    "par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tresorerie_virements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tresorerie_releves" (
    "id" SERIAL NOT NULL,
    "compte_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "solde" DECIMAL(14,0) NOT NULL,
    "notes" TEXT,
    "par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tresorerie_releves_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tresorerie_operations_numero_key" ON "tresorerie_operations"("numero");

-- CreateIndex
CREATE INDEX "tresorerie_operations_date_idx" ON "tresorerie_operations"("date");

-- CreateIndex
CREATE INDEX "tresorerie_operations_compte_id_date_idx" ON "tresorerie_operations"("compte_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "tresorerie_virements_numero_key" ON "tresorerie_virements"("numero");

-- CreateIndex
CREATE INDEX "tresorerie_virements_date_idx" ON "tresorerie_virements"("date");

-- CreateIndex
CREATE INDEX "tresorerie_releves_compte_id_date_idx" ON "tresorerie_releves"("compte_id", "date");
