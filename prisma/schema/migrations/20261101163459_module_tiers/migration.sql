-- CreateEnum
CREATE TYPE "TiersNature" AS ENUM ('PROSPECT', 'CLIENT', 'FOURNISSEUR');

-- CreateEnum
CREATE TYPE "TiersTypePersonne" AS ENUM ('ENTREPRISE', 'ADMINISTRATION', 'PARTICULIER');

-- CreateEnum
CREATE TYPE "TiersStatutProspect" AS ENUM ('NOUVEAU', 'CONTACTE', 'QUALIFIE', 'DEVIS_ENVOYE', 'PERDU');

-- CreateEnum
CREATE TYPE "TiersOrigine" AS ENUM ('APPORTEUR_AFFAIRES', 'RECOMMANDATION', 'SALON', 'SITE_WEB', 'RESEAUX_SOCIAUX', 'DEMARCHAGE', 'APPEL_OFFRES', 'AUTRE');

-- CreateEnum
CREATE TYPE "TiersTypeEchange" AS ENUM ('APPEL', 'EMAIL', 'RENDEZ_VOUS', 'VISITE', 'COURRIER', 'WHATSAPP', 'NOTE');

-- CreateTable
CREATE TABLE "tiers_fiches" (
    "id" SERIAL NOT NULL,
    "nature" "TiersNature" NOT NULL,
    "numero" TEXT NOT NULL,
    "numero_prospect" TEXT,
    "type_personne" "TiersTypePersonne" NOT NULL DEFAULT 'ENTREPRISE',
    "raison_sociale" TEXT NOT NULL,
    "nom_recherche" TEXT NOT NULL,
    "forme_juridique" TEXT,
    "secteur_activite" TEXT,
    "nif" TEXT,
    "rccm" TEXT,
    "telephone" TEXT,
    "email" TEXT,
    "site_web" TEXT,
    "adresse" TEXT,
    "quartier" TEXT,
    "boite_postale" TEXT,
    "ville" TEXT,
    "pays" TEXT NOT NULL DEFAULT 'Gabon',
    "statut_prospect" "TiersStatutProspect",
    "origine" "TiersOrigine",
    "apporteur_affaires" TEXT,
    "delai_paiement_jours" INTEGER,
    "mode_reglement" TEXT,
    "plafond_credit" DECIMAL(14,0),
    "conditions_achat" TEXT,
    "produits_fournis" TEXT,
    "delai_livraison_jours" INTEGER,
    "commercial_id" TEXT,
    "notes" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "converti_client_le" TIMESTAMP(3),
    "cree_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tiers_fiches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tiers_contacts" (
    "id" SERIAL NOT NULL,
    "fiche_id" INTEGER NOT NULL,
    "civilite" TEXT,
    "prenom" TEXT,
    "nom" TEXT NOT NULL,
    "fonction" TEXT,
    "telephone" TEXT,
    "mobile" TEXT,
    "email" TEXT,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tiers_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tiers_sites" (
    "id" SERIAL NOT NULL,
    "fiche_id" INTEGER NOT NULL,
    "nom" TEXT NOT NULL,
    "adresse" TEXT,
    "quartier" TEXT,
    "boite_postale" TEXT,
    "ville" TEXT,
    "pays" TEXT NOT NULL DEFAULT 'Gabon',
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "contact_sur_place" TEXT,
    "telephone" TEXT,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tiers_sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tiers_echanges" (
    "id" SERIAL NOT NULL,
    "fiche_id" INTEGER NOT NULL,
    "contact_id" INTEGER,
    "type" "TiersTypeEchange" NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "objet" TEXT NOT NULL,
    "compte_rendu" TEXT,
    "relance_le" TIMESTAMP(3),
    "relance_faite" BOOLEAN NOT NULL DEFAULT false,
    "auteur_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tiers_echanges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tiers_fiches_numero_key" ON "tiers_fiches"("numero");

-- CreateIndex
CREATE INDEX "tiers_fiches_nature_actif_idx" ON "tiers_fiches"("nature", "actif");

-- CreateIndex
CREATE INDEX "tiers_fiches_nom_recherche_idx" ON "tiers_fiches"("nom_recherche");

-- CreateIndex
CREATE INDEX "tiers_fiches_ville_idx" ON "tiers_fiches"("ville");

-- CreateIndex
CREATE INDEX "tiers_contacts_fiche_id_idx" ON "tiers_contacts"("fiche_id");

-- CreateIndex
CREATE INDEX "tiers_sites_fiche_id_idx" ON "tiers_sites"("fiche_id");

-- CreateIndex
CREATE INDEX "tiers_echanges_fiche_id_date_idx" ON "tiers_echanges"("fiche_id", "date");

-- CreateIndex
CREATE INDEX "tiers_echanges_relance_le_relance_faite_idx" ON "tiers_echanges"("relance_le", "relance_faite");

-- AddForeignKey
ALTER TABLE "tiers_contacts" ADD CONSTRAINT "tiers_contacts_fiche_id_fkey" FOREIGN KEY ("fiche_id") REFERENCES "tiers_fiches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tiers_sites" ADD CONSTRAINT "tiers_sites_fiche_id_fkey" FOREIGN KEY ("fiche_id") REFERENCES "tiers_fiches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tiers_echanges" ADD CONSTRAINT "tiers_echanges_fiche_id_fkey" FOREIGN KEY ("fiche_id") REFERENCES "tiers_fiches"("id") ON DELETE CASCADE ON UPDATE CASCADE;
