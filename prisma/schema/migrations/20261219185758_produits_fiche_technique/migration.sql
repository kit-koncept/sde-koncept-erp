-- CreateEnum
CREATE TYPE "ProduitsNatureFichier" AS ENUM ('PHOTO', 'DOCUMENT');

-- CreateTable
CREATE TABLE "produits_caracteristiques" (
    "id" SERIAL NOT NULL,
    "article_id" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,
    "valeur" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 100,

    CONSTRAINT "produits_caracteristiques_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produits_fichiers" (
    "id" SERIAL NOT NULL,
    "article_id" INTEGER NOT NULL,
    "nature" "ProduitsNatureFichier" NOT NULL,
    "nom" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "taille" INTEGER NOT NULL,
    "contenu" BYTEA NOT NULL,
    "principale" BOOLEAN NOT NULL DEFAULT false,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "par_id" TEXT,

    CONSTRAINT "produits_fichiers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "produits_caracteristiques_article_id_idx" ON "produits_caracteristiques"("article_id");

-- CreateIndex
CREATE INDEX "produits_fichiers_article_id_nature_idx" ON "produits_fichiers"("article_id", "nature");

-- AddForeignKey
ALTER TABLE "produits_caracteristiques" ADD CONSTRAINT "produits_caracteristiques_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "produits_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produits_fichiers" ADD CONSTRAINT "produits_fichiers_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "produits_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
