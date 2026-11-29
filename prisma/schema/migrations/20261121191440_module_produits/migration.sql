-- CreateEnum
CREATE TYPE "ProduitsType" AS ENUM ('FOURNITURE', 'PRESTATION', 'OUVRAGE');

-- CreateTable
CREATE TABLE "produits_categories" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 500,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "produits_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produits_articles" (
    "id" SERIAL NOT NULL,
    "reference" TEXT NOT NULL,
    "type" "ProduitsType" NOT NULL,
    "designation" TEXT NOT NULL,
    "description" TEXT,
    "categorie_id" INTEGER,
    "unite" TEXT NOT NULL DEFAULT 'u',
    "prix_achat_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "frais_approche_pourcent" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "prix_vente_ht" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "coefficient_vente" DECIMAL(6,3),
    "fournisseur_id" INTEGER,
    "reference_fournisseur" TEXT,
    "marque" TEXT,
    "gere_en_stock" BOOLEAN NOT NULL DEFAULT false,
    "seuil_alerte" DECIMAL(14,3),
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produits_articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produits_composants" (
    "id" SERIAL NOT NULL,
    "ouvrage_id" INTEGER NOT NULL,
    "composant_id" INTEGER NOT NULL,
    "quantite" DECIMAL(14,4) NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "produits_composants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produits_grilles" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "remise_pourcent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "ordre" INTEGER NOT NULL DEFAULT 100,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "produits_grilles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produits_prix_grilles" (
    "grille_id" INTEGER NOT NULL,
    "article_id" INTEGER NOT NULL,
    "prix_ht" DECIMAL(14,0) NOT NULL,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produits_prix_grilles_pkey" PRIMARY KEY ("grille_id","article_id")
);

-- CreateTable
CREATE TABLE "produits_grilles_clients" (
    "tiers_id" INTEGER NOT NULL,
    "grille_id" INTEGER NOT NULL,

    CONSTRAINT "produits_grilles_clients_pkey" PRIMARY KEY ("tiers_id")
);

-- CreateTable
CREATE TABLE "produits_historique_prix" (
    "id" SERIAL NOT NULL,
    "article_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "prix_achat_ht" DECIMAL(14,0) NOT NULL,
    "prix_vente_ht" DECIMAL(14,0) NOT NULL,
    "par_id" TEXT,
    "motif" TEXT,

    CONSTRAINT "produits_historique_prix_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "produits_categories_nom_key" ON "produits_categories"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "produits_articles_reference_key" ON "produits_articles"("reference");

-- CreateIndex
CREATE INDEX "produits_articles_type_actif_idx" ON "produits_articles"("type", "actif");

-- CreateIndex
CREATE INDEX "produits_articles_categorie_id_idx" ON "produits_articles"("categorie_id");

-- CreateIndex
CREATE INDEX "produits_articles_fournisseur_id_idx" ON "produits_articles"("fournisseur_id");

-- CreateIndex
CREATE UNIQUE INDEX "produits_composants_ouvrage_id_composant_id_key" ON "produits_composants"("ouvrage_id", "composant_id");

-- CreateIndex
CREATE UNIQUE INDEX "produits_grilles_nom_key" ON "produits_grilles"("nom");

-- CreateIndex
CREATE INDEX "produits_historique_prix_article_id_date_idx" ON "produits_historique_prix"("article_id", "date");

-- AddForeignKey
ALTER TABLE "produits_articles" ADD CONSTRAINT "produits_articles_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "produits_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_composants" ADD CONSTRAINT "produits_composants_ouvrage_id_fkey" FOREIGN KEY ("ouvrage_id") REFERENCES "produits_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_composants" ADD CONSTRAINT "produits_composants_composant_id_fkey" FOREIGN KEY ("composant_id") REFERENCES "produits_articles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_prix_grilles" ADD CONSTRAINT "produits_prix_grilles_grille_id_fkey" FOREIGN KEY ("grille_id") REFERENCES "produits_grilles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_prix_grilles" ADD CONSTRAINT "produits_prix_grilles_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "produits_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_grilles_clients" ADD CONSTRAINT "produits_grilles_clients_grille_id_fkey" FOREIGN KEY ("grille_id") REFERENCES "produits_grilles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_historique_prix" ADD CONSTRAINT "produits_historique_prix_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "produits_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Catégories de départ (modifiables dans Produits & tarifs → Catégories)
INSERT INTO "produits_categories" ("nom", "ordre") VALUES
  ('Gros œuvre', 10), ('Second œuvre', 20), ('Électricité', 30), ('Plomberie / sanitaire', 40),
  ('Menuiserie', 50), ('Peinture / revêtements', 60), ('Carrelage', 70), ('Quincaillerie', 80),
  ('Climatisation / énergie', 90), ('Main d''œuvre', 100), ('Transport / location d''engins', 110), ('Études / ingénierie', 120)
ON CONFLICT ("nom") DO NOTHING;
