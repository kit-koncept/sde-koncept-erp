-- CreateEnum
CREATE TYPE "AchatsTypeDocument" AS ENUM ('COMMANDE', 'RECEPTION', 'FACTURE', 'AVOIR');

-- CreateEnum
CREATE TYPE "AchatsStatut" AS ENUM ('BROUILLON', 'EMIS', 'ANNULE');

-- CreateTable
CREATE TABLE "achats_documents" (
    "id" SERIAL NOT NULL,
    "type" "AchatsTypeDocument" NOT NULL,
    "numero" TEXT,
    "statut" "AchatsStatut" NOT NULL DEFAULT 'BROUILLON',
    "fournisseur_id" INTEGER NOT NULL,
    "fournisseur_nom" TEXT NOT NULL,
    "reference_fournisseur" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "date_echeance" TIMESTAMP(3),
    "date_livraison_prevue" TIMESTAMP(3),
    "objet" TEXT,
    "lieu_livraison" TEXT,
    "acheteur_id" TEXT,
    "chantier_id" INTEGER,
    "origine_id" INTEGER,
    "depot_id" INTEGER,
    "taxes_appliquees" JSONB NOT NULL DEFAULT '[]',
    "conditions" TEXT,
    "notes_internes" TEXT,
    "remise_globale_pourcent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "total_brut_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "remise_globale" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "total_fournitures_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "total_prestations_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "total_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "taxes" JSONB NOT NULL DEFAULT '[]',
    "total_taxes" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "total_retenues" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "net_a_payer" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "fichier_nom" TEXT,
    "fichier_type" TEXT,
    "fichier" BYTEA,
    "cree_par_id" TEXT,
    "emis_le" TIMESTAMP(3),
    "emis_par_id" TEXT,
    "annule_le" TIMESTAMP(3),
    "motif_annulation" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "achats_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achats_lignes" (
    "id" SERIAL NOT NULL,
    "document_id" INTEGER NOT NULL,
    "ordre" INTEGER NOT NULL,
    "article_id" INTEGER,
    "reference" TEXT,
    "designation" TEXT NOT NULL,
    "nature" TEXT NOT NULL DEFAULT 'FOURNITURE',
    "unite" TEXT,
    "quantite" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "prix_unitaire_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "remise_pourcent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "montant_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "titre" BOOLEAN NOT NULL DEFAULT false,
    "ligne_origine_id" INTEGER,

    CONSTRAINT "achats_lignes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achats_paiements" (
    "id" SERIAL NOT NULL,
    "document_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "montant" DECIMAL(14,0) NOT NULL,
    "mode" TEXT NOT NULL,
    "compte_id" INTEGER,
    "reference" TEXT,
    "notes" TEXT,
    "par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "achats_paiements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achats_historique" (
    "id" SERIAL NOT NULL,
    "document_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "par_id" TEXT,

    CONSTRAINT "achats_historique_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "achats_documents_numero_key" ON "achats_documents"("numero");

-- CreateIndex
CREATE INDEX "achats_documents_type_date_idx" ON "achats_documents"("type", "date");

-- CreateIndex
CREATE INDEX "achats_documents_fournisseur_id_date_idx" ON "achats_documents"("fournisseur_id", "date");

-- CreateIndex
CREATE INDEX "achats_documents_statut_idx" ON "achats_documents"("statut");

-- CreateIndex
CREATE INDEX "achats_documents_origine_id_idx" ON "achats_documents"("origine_id");

-- CreateIndex
CREATE INDEX "achats_documents_chantier_id_idx" ON "achats_documents"("chantier_id");

-- CreateIndex
CREATE INDEX "achats_lignes_document_id_ordre_idx" ON "achats_lignes"("document_id", "ordre");

-- CreateIndex
CREATE INDEX "achats_lignes_ligne_origine_id_idx" ON "achats_lignes"("ligne_origine_id");

-- CreateIndex
CREATE INDEX "achats_paiements_date_idx" ON "achats_paiements"("date");

-- CreateIndex
CREATE INDEX "achats_paiements_document_id_idx" ON "achats_paiements"("document_id");

-- CreateIndex
CREATE INDEX "achats_historique_document_id_date_idx" ON "achats_historique"("document_id", "date");

-- AddForeignKey
ALTER TABLE "achats_documents" ADD CONSTRAINT "achats_documents_origine_id_fkey" FOREIGN KEY ("origine_id") REFERENCES "achats_documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achats_lignes" ADD CONSTRAINT "achats_lignes_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "achats_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achats_paiements" ADD CONSTRAINT "achats_paiements_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "achats_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achats_historique" ADD CONSTRAINT "achats_historique_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "achats_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
