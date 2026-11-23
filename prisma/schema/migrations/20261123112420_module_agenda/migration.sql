-- CreateEnum
CREATE TYPE "AgendaPilier" AS ENUM ('COMMERCIAL', 'FINANCIER', 'TECHNIQUE', 'ADMINISTRATIF');

-- CreateEnum
CREATE TYPE "AgendaType" AS ENUM ('RENDEZ_VOUS', 'REUNION', 'ECHEANCE', 'RAPPEL', 'TACHE');

-- CreateEnum
CREATE TYPE "AgendaRecurrence" AS ENUM ('AUCUNE', 'HEBDOMADAIRE', 'MENSUELLE', 'TRIMESTRIELLE', 'ANNUELLE');

-- CreateTable
CREATE TABLE "agenda_evenements" (
    "id" SERIAL NOT NULL,
    "titre" TEXT NOT NULL,
    "pilier" "AgendaPilier" NOT NULL,
    "type" "AgendaType" NOT NULL DEFAULT 'RAPPEL',
    "debut" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3),
    "journee" BOOLEAN NOT NULL DEFAULT false,
    "lieu" TEXT,
    "description" TEXT,
    "participants" JSONB NOT NULL DEFAULT '[]',
    "recurrence" "AgendaRecurrence" NOT NULL DEFAULT 'AUCUNE',
    "fin_recurrence" TIMESTAMP(3),
    "rappel_jours" INTEGER NOT NULL DEFAULT 0,
    "tiers_id" INTEGER,
    "chantier_id" INTEGER,
    "cree_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agenda_evenements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agenda_faits" (
    "evenement_id" INTEGER NOT NULL,
    "occurrence" TEXT NOT NULL,
    "fait_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "par_id" TEXT,

    CONSTRAINT "agenda_faits_pkey" PRIMARY KEY ("evenement_id","occurrence")
);

-- CreateIndex
CREATE INDEX "agenda_evenements_debut_idx" ON "agenda_evenements"("debut");

-- CreateIndex
CREATE INDEX "agenda_evenements_pilier_idx" ON "agenda_evenements"("pilier");

-- AddForeignKey
ALTER TABLE "agenda_faits" ADD CONSTRAINT "agenda_faits_evenement_id_fkey" FOREIGN KEY ("evenement_id") REFERENCES "agenda_evenements"("id") ON DELETE CASCADE ON UPDATE CASCADE;
