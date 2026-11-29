-- CreateEnum
CREATE TYPE "BtpStatut" AS ENUM ('ETUDE', 'PREPARATION', 'EN_COURS', 'SUSPENDU', 'RECEPTIONNE', 'CLOS');

-- CreateEnum
CREATE TYPE "BtpTypeJournal" AS ENUM ('NOTE', 'AVANCEMENT', 'INCIDENT', 'SECURITE', 'METEO', 'VISITE', 'LIVRAISON');

-- CreateEnum
CREATE TYPE "BtpCategorieFichier" AS ENUM ('PHOTO', 'PLAN', 'PERMIS', 'CONTRAT', 'PV', 'RAPPORT', 'AUTRE');

-- CreateTable
CREATE TABLE "btp_chantiers" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "client_id" INTEGER NOT NULL,
    "commande_id" INTEGER,
    "adresse" TEXT,
    "ville" TEXT,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "description" TEXT,
    "statut" "BtpStatut" NOT NULL DEFAULT 'PREPARATION',
    "chef_chantier_id" TEXT,
    "conducteur_id" TEXT,
    "montant_marche_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "budget_couts" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "retenue_garantie" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "debut_prevu" TIMESTAMP(3),
    "fin_prevue" TIMESTAMP(3),
    "debut_reel" TIMESTAMP(3),
    "fin_reelle" TIMESTAMP(3),
    "depot_id" INTEGER,
    "permis_construire" TEXT,
    "cree_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "btp_chantiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_taches" (
    "id" SERIAL NOT NULL,
    "chantier_id" INTEGER NOT NULL,
    "lot" TEXT,
    "libelle" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 0,
    "debut_prevu" TIMESTAMP(3) NOT NULL,
    "fin_prevue" TIMESTAMP(3) NOT NULL,
    "debut_reel" TIMESTAMP(3),
    "fin_reelle" TIMESTAMP(3),
    "avancement" INTEGER NOT NULL DEFAULT 0,
    "poids" DECIMAL(14,0) NOT NULL DEFAULT 1,
    "jalon" BOOLEAN NOT NULL DEFAULT false,
    "precedente_id" INTEGER,
    "responsable_id" TEXT,
    "prestataire_id" INTEGER,
    "notes" TEXT,

    CONSTRAINT "btp_taches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_situations" (
    "id" SERIAL NOT NULL,
    "chantier_id" INTEGER NOT NULL,
    "numero" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "cumul_ht" DECIMAL(14,0) NOT NULL,
    "montant_ht" DECIMAL(14,0) NOT NULL,
    "retenue_garantie" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "facture_id" INTEGER,
    "notes" TEXT,
    "cree_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "btp_situations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_situations_lignes" (
    "id" SERIAL NOT NULL,
    "situation_id" INTEGER NOT NULL,
    "ligne_commande_id" INTEGER NOT NULL,
    "designation" TEXT NOT NULL,
    "montant_marche_ht" DECIMAL(14,0) NOT NULL,
    "pourcent_cumule" DECIMAL(5,2) NOT NULL,
    "pourcent_precedent" DECIMAL(5,2) NOT NULL,
    "montant_ht" DECIMAL(14,0) NOT NULL,

    CONSTRAINT "btp_situations_lignes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_reunions" (
    "id" SERIAL NOT NULL,
    "chantier_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "objet" TEXT NOT NULL,
    "participants" TEXT,
    "compte_rendu" TEXT,
    "decisions" TEXT,
    "prochaine" TIMESTAMP(3),
    "redacteur_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "btp_reunions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_journal" (
    "id" SERIAL NOT NULL,
    "chantier_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" "BtpTypeJournal" NOT NULL DEFAULT 'NOTE',
    "texte" TEXT NOT NULL,
    "effectif" INTEGER,
    "auteur_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "btp_journal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_fichiers" (
    "id" SERIAL NOT NULL,
    "chantier_id" INTEGER NOT NULL,
    "categorie" "BtpCategorieFichier" NOT NULL DEFAULT 'PHOTO',
    "nom" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "taille" INTEGER NOT NULL,
    "contenu" BYTEA NOT NULL,
    "legende" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "par_id" TEXT,

    CONSTRAINT "btp_fichiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "btp_intervenants" (
    "id" SERIAL NOT NULL,
    "chantier_id" INTEGER NOT NULL,
    "tiers_id" INTEGER NOT NULL,
    "role" TEXT,
    "montant_ht" DECIMAL(14,0),
    "debut" TIMESTAMP(3),
    "fin" TIMESTAMP(3),

    CONSTRAINT "btp_intervenants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "btp_chantiers_code_key" ON "btp_chantiers"("code");

-- CreateIndex
CREATE INDEX "btp_chantiers_statut_idx" ON "btp_chantiers"("statut");

-- CreateIndex
CREATE INDEX "btp_chantiers_client_id_idx" ON "btp_chantiers"("client_id");

-- CreateIndex
CREATE INDEX "btp_taches_chantier_id_ordre_idx" ON "btp_taches"("chantier_id", "ordre");

-- CreateIndex
CREATE UNIQUE INDEX "btp_situations_chantier_id_numero_key" ON "btp_situations"("chantier_id", "numero");

-- CreateIndex
CREATE INDEX "btp_reunions_chantier_id_date_idx" ON "btp_reunions"("chantier_id", "date");

-- CreateIndex
CREATE INDEX "btp_journal_chantier_id_date_idx" ON "btp_journal"("chantier_id", "date");

-- CreateIndex
CREATE INDEX "btp_fichiers_chantier_id_categorie_idx" ON "btp_fichiers"("chantier_id", "categorie");

-- CreateIndex
CREATE UNIQUE INDEX "btp_intervenants_chantier_id_tiers_id_key" ON "btp_intervenants"("chantier_id", "tiers_id");

-- AddForeignKey
ALTER TABLE "btp_taches" ADD CONSTRAINT "btp_taches_chantier_id_fkey" FOREIGN KEY ("chantier_id") REFERENCES "btp_chantiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "btp_situations" ADD CONSTRAINT "btp_situations_chantier_id_fkey" FOREIGN KEY ("chantier_id") REFERENCES "btp_chantiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "btp_situations_lignes" ADD CONSTRAINT "btp_situations_lignes_situation_id_fkey" FOREIGN KEY ("situation_id") REFERENCES "btp_situations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "btp_reunions" ADD CONSTRAINT "btp_reunions_chantier_id_fkey" FOREIGN KEY ("chantier_id") REFERENCES "btp_chantiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "btp_journal" ADD CONSTRAINT "btp_journal_chantier_id_fkey" FOREIGN KEY ("chantier_id") REFERENCES "btp_chantiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "btp_fichiers" ADD CONSTRAINT "btp_fichiers_chantier_id_fkey" FOREIGN KEY ("chantier_id") REFERENCES "btp_chantiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "btp_intervenants" ADD CONSTRAINT "btp_intervenants_chantier_id_fkey" FOREIGN KEY ("chantier_id") REFERENCES "btp_chantiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
