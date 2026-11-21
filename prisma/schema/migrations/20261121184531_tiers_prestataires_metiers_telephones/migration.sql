-- CreateEnum
CREATE TYPE "TiersTailleStructure" AS ENUM ('ENTREPRISE_INDIVIDUELLE', 'SOUS_TRAITANT_INDEPENDANT', 'TPE', 'PME', 'GRANDE_ENTREPRISE');

-- CreateEnum
CREATE TYPE "TiersTypeTelephone" AS ENUM ('FIXE', 'MOBILE', 'WHATSAPP', 'FAX', 'AUTRE');

-- AlterEnum
ALTER TYPE "TiersNature" ADD VALUE 'PRESTATAIRE';

-- AlterTable
ALTER TABLE "tiers_fiches" ADD COLUMN     "effectif" INTEGER,
ADD COLUMN     "taille_structure" "TiersTailleStructure";

-- CreateTable
CREATE TABLE "tiers_telephones" (
    "id" SERIAL NOT NULL,
    "fiche_id" INTEGER NOT NULL,
    "type" "TiersTypeTelephone" NOT NULL DEFAULT 'FIXE',
    "numero" TEXT NOT NULL,
    "libelle" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tiers_telephones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tiers_metiers" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 100,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tiers_metiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tiers_fiches_metiers" (
    "fiche_id" INTEGER NOT NULL,
    "metier_id" INTEGER NOT NULL,

    CONSTRAINT "tiers_fiches_metiers_pkey" PRIMARY KEY ("fiche_id","metier_id")
);

-- CreateIndex
CREATE INDEX "tiers_telephones_fiche_id_idx" ON "tiers_telephones"("fiche_id");

-- CreateIndex
CREATE UNIQUE INDEX "tiers_metiers_nom_key" ON "tiers_metiers"("nom");

-- CreateIndex
CREATE INDEX "tiers_fiches_metiers_metier_id_idx" ON "tiers_fiches_metiers"("metier_id");

-- AddForeignKey
ALTER TABLE "tiers_telephones" ADD CONSTRAINT "tiers_telephones_fiche_id_fkey" FOREIGN KEY ("fiche_id") REFERENCES "tiers_fiches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tiers_fiches_metiers" ADD CONSTRAINT "tiers_fiches_metiers_fiche_id_fkey" FOREIGN KEY ("fiche_id") REFERENCES "tiers_fiches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tiers_fiches_metiers" ADD CONSTRAINT "tiers_fiches_metiers_metier_id_fkey" FOREIGN KEY ("metier_id") REFERENCES "tiers_metiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Liste des métiers par défaut (modifiable dans Tiers → Métiers)
INSERT INTO "tiers_metiers" ("nom", "ordre") VALUES
  ('Maçonnerie', 10),
  ('VRD', 20),
  ('Charpente', 30),
  ('Couverture', 40),
  ('Menuiseries alu', 50),
  ('Menuiseries bois', 60),
  ('Électricité', 70),
  ('Plomberie', 80),
  ('Carrelage', 90),
  ('Revêtement de sol', 100),
  ('Plâtrerie peinture', 110),
  ('Staff', 120),
  ('Façades', 130),
  ('Serrurerie-métallerie-ferronnerie', 140),
  ('Climatisation', 150),
  ('Énergie solaire', 160),
  ('Éclairage', 170)
ON CONFLICT ("nom") DO NOTHING;
