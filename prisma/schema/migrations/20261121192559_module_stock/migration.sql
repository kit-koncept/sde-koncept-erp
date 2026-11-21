-- CreateEnum
CREATE TYPE "StockTypeDepot" AS ENUM ('MAGASIN', 'CHANTIER', 'VEHICULE');

-- CreateEnum
CREATE TYPE "StockTypeMouvement" AS ENUM ('ENTREE', 'SORTIE', 'TRANSFERT_SORTIE', 'TRANSFERT_ENTREE', 'AJUSTEMENT');

-- CreateEnum
CREATE TYPE "StockOrigine" AS ENUM ('MANUEL', 'ACHAT', 'VENTE', 'CHANTIER', 'RETOUR', 'INVENTAIRE', 'TRANSFERT');

-- CreateEnum
CREATE TYPE "StockStatutInventaire" AS ENUM ('EN_COURS', 'VALIDE', 'ANNULE');

-- CreateTable
CREATE TABLE "stock_depots" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "type" "StockTypeDepot" NOT NULL DEFAULT 'MAGASIN',
    "adresse" TEXT,
    "responsable_id" TEXT,
    "par_defaut" BOOLEAN NOT NULL DEFAULT false,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_depots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_situations" (
    "article_id" INTEGER NOT NULL,
    "depot_id" INTEGER NOT NULL,
    "quantite" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stock_situations_pkey" PRIMARY KEY ("article_id","depot_id")
);

-- CreateTable
CREATE TABLE "stock_valorisations" (
    "article_id" INTEGER NOT NULL,
    "quantite" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "cmup" DECIMAL(16,4) NOT NULL DEFAULT 0,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stock_valorisations_pkey" PRIMARY KEY ("article_id")
);

-- CreateTable
CREATE TABLE "stock_mouvements" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" "StockTypeMouvement" NOT NULL,
    "origine" "StockOrigine" NOT NULL DEFAULT 'MANUEL',
    "article_id" INTEGER NOT NULL,
    "depot_id" INTEGER NOT NULL,
    "quantite" DECIMAL(14,3) NOT NULL,
    "cout_unitaire" DECIMAL(16,4) NOT NULL,
    "valeur" DECIMAL(14,0) NOT NULL,
    "stock_apres" DECIMAL(14,3) NOT NULL,
    "cmup_apres" DECIMAL(16,4) NOT NULL,
    "document_module" TEXT,
    "document_id" INTEGER,
    "document_ref" TEXT,
    "tiers_id" INTEGER,
    "chantier_id" INTEGER,
    "lot" TEXT,
    "motif" TEXT,
    "par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_mouvements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_inventaires" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "depot_id" INTEGER NOT NULL,
    "statut" "StockStatutInventaire" NOT NULL DEFAULT 'EN_COURS',
    "notes" TEXT,
    "cree_par_id" TEXT,
    "valide_le" TIMESTAMP(3),
    "valide_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_inventaires_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_inventaires_lignes" (
    "id" SERIAL NOT NULL,
    "inventaire_id" INTEGER NOT NULL,
    "article_id" INTEGER NOT NULL,
    "theorique" DECIMAL(14,3) NOT NULL,
    "comptee" DECIMAL(14,3),
    "commentaire" TEXT,

    CONSTRAINT "stock_inventaires_lignes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "stock_depots_code_key" ON "stock_depots"("code");

-- CreateIndex
CREATE INDEX "stock_situations_depot_id_idx" ON "stock_situations"("depot_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_mouvements_numero_key" ON "stock_mouvements"("numero");

-- CreateIndex
CREATE INDEX "stock_mouvements_article_id_date_idx" ON "stock_mouvements"("article_id", "date");

-- CreateIndex
CREATE INDEX "stock_mouvements_depot_id_date_idx" ON "stock_mouvements"("depot_id", "date");

-- CreateIndex
CREATE INDEX "stock_mouvements_date_idx" ON "stock_mouvements"("date");

-- CreateIndex
CREATE INDEX "stock_mouvements_document_module_document_id_idx" ON "stock_mouvements"("document_module", "document_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_inventaires_numero_key" ON "stock_inventaires"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "stock_inventaires_lignes_inventaire_id_article_id_key" ON "stock_inventaires_lignes"("inventaire_id", "article_id");

-- AddForeignKey
ALTER TABLE "stock_situations" ADD CONSTRAINT "stock_situations_depot_id_fkey" FOREIGN KEY ("depot_id") REFERENCES "stock_depots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_mouvements" ADD CONSTRAINT "stock_mouvements_depot_id_fkey" FOREIGN KEY ("depot_id") REFERENCES "stock_depots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_inventaires" ADD CONSTRAINT "stock_inventaires_depot_id_fkey" FOREIGN KEY ("depot_id") REFERENCES "stock_depots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_inventaires_lignes" ADD CONSTRAINT "stock_inventaires_lignes_inventaire_id_fkey" FOREIGN KEY ("inventaire_id") REFERENCES "stock_inventaires"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Dépôt par défaut (modifiable dans Stock → Dépôts)
INSERT INTO "stock_depots" ("code", "nom", "type", "par_defaut") VALUES ('MAG', 'Magasin principal', 'MAGASIN', true) ON CONFLICT ("code") DO NOTHING;
