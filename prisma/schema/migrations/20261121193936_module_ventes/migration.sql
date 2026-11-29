-- CreateEnum
CREATE TYPE "VentesTypeDocument" AS ENUM ('DEVIS', 'COMMANDE', 'ACOMPTE', 'LIVRAISON', 'FACTURE', 'AVOIR');

-- CreateEnum
CREATE TYPE "VentesStatut" AS ENUM ('BROUILLON', 'EMIS', 'ACCEPTE', 'REFUSE', 'ANNULE');

-- CreateTable
CREATE TABLE "ventes_documents" (
    "id" SERIAL NOT NULL,
    "type" "VentesTypeDocument" NOT NULL,
    "numero" TEXT,
    "statut" "VentesStatut" NOT NULL DEFAULT 'BROUILLON',
    "client_id" INTEGER NOT NULL,
    "client_nom" TEXT NOT NULL,
    "client_adresse" TEXT,
    "client_nif" TEXT,
    "contact" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "date_validite" TIMESTAMP(3),
    "date_echeance" TIMESTAMP(3),
    "date_livraison_prevue" TIMESTAMP(3),
    "objet" TEXT,
    "reference_client" TEXT,
    "lieu_livraison" TEXT,
    "commercial_id" TEXT,
    "chantier_id" INTEGER,
    "origine_id" INTEGER,
    "depot_id" INTEGER,
    "conditions_paiement" TEXT,
    "delai_execution" TEXT,
    "mentions" TEXT,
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
    "acomptes_deduits" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "cout_total" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "cree_par_id" TEXT,
    "emis_le" TIMESTAMP(3),
    "emis_par_id" TEXT,
    "envoye_le" TIMESTAMP(3),
    "annule_le" TIMESTAMP(3),
    "motif_annulation" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ventes_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ventes_lignes" (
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
    "cout_unitaire" DECIMAL(14,0),
    "titre" BOOLEAN NOT NULL DEFAULT false,
    "ligne_origine_id" INTEGER,

    CONSTRAINT "ventes_lignes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ventes_reglements" (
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

    CONSTRAINT "ventes_reglements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ventes_imputations" (
    "facture_id" INTEGER NOT NULL,
    "acompte_id" INTEGER NOT NULL,
    "montant" DECIMAL(14,0) NOT NULL,

    CONSTRAINT "ventes_imputations_pkey" PRIMARY KEY ("facture_id","acompte_id")
);

-- CreateTable
CREATE TABLE "ventes_historique" (
    "id" SERIAL NOT NULL,
    "document_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "par_id" TEXT,

    CONSTRAINT "ventes_historique_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ventes_documents_numero_key" ON "ventes_documents"("numero");

-- CreateIndex
CREATE INDEX "ventes_documents_type_date_idx" ON "ventes_documents"("type", "date");

-- CreateIndex
CREATE INDEX "ventes_documents_client_id_date_idx" ON "ventes_documents"("client_id", "date");

-- CreateIndex
CREATE INDEX "ventes_documents_statut_idx" ON "ventes_documents"("statut");

-- CreateIndex
CREATE INDEX "ventes_documents_origine_id_idx" ON "ventes_documents"("origine_id");

-- CreateIndex
CREATE INDEX "ventes_documents_commercial_id_idx" ON "ventes_documents"("commercial_id");

-- CreateIndex
CREATE INDEX "ventes_lignes_document_id_ordre_idx" ON "ventes_lignes"("document_id", "ordre");

-- CreateIndex
CREATE INDEX "ventes_lignes_ligne_origine_id_idx" ON "ventes_lignes"("ligne_origine_id");

-- CreateIndex
CREATE INDEX "ventes_lignes_article_id_idx" ON "ventes_lignes"("article_id");

-- CreateIndex
CREATE INDEX "ventes_reglements_date_idx" ON "ventes_reglements"("date");

-- CreateIndex
CREATE INDEX "ventes_reglements_document_id_idx" ON "ventes_reglements"("document_id");

-- CreateIndex
CREATE INDEX "ventes_historique_document_id_date_idx" ON "ventes_historique"("document_id", "date");

-- AddForeignKey
ALTER TABLE "ventes_documents" ADD CONSTRAINT "ventes_documents_origine_id_fkey" FOREIGN KEY ("origine_id") REFERENCES "ventes_documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ventes_lignes" ADD CONSTRAINT "ventes_lignes_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "ventes_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ventes_reglements" ADD CONSTRAINT "ventes_reglements_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "ventes_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ventes_imputations" ADD CONSTRAINT "ventes_imputations_facture_id_fkey" FOREIGN KEY ("facture_id") REFERENCES "ventes_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ventes_imputations" ADD CONSTRAINT "ventes_imputations_acompte_id_fkey" FOREIGN KEY ("acompte_id") REFERENCES "ventes_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ventes_historique" ADD CONSTRAINT "ventes_historique_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "ventes_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
