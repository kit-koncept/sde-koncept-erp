-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'DIRECTION', 'COMMERCIAL', 'COMPTABLE', 'TECHNIQUE', 'LECTURE');

-- CreateEnum
CREATE TYPE "AssietteTaxe" AS ENUM ('FOURNITURES', 'PRESTATIONS', 'TOUT');

-- CreateEnum
CREATE TYPE "SensTaxe" AS ENUM ('AJOUTEE', 'RETENUE');

-- CreateTable
CREATE TABLE "utilisateurs" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "telephone" TEXT,
    "mot_de_passe_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'LECTURE',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "doit_changer_mot_de_passe" BOOLEAN NOT NULL DEFAULT true,
    "derniere_connexion" TIMESTAMP(3),
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utilisateurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "societe" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "raison_sociale" TEXT NOT NULL,
    "forme_juridique" TEXT,
    "nif" TEXT,
    "rccm" TEXT,
    "adresse" TEXT,
    "boite_postale" TEXT,
    "ville" TEXT,
    "pays" TEXT NOT NULL DEFAULT 'Gabon',
    "telephone" TEXT,
    "email" TEXT,
    "site_web" TEXT,
    "logo_url" TEXT,
    "devise" TEXT NOT NULL DEFAULT 'XAF',
    "banque" TEXT,
    "coordonnees_bancaires" TEXT,
    "associes" TEXT,
    "mentions_pied_de_page" TEXT,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "societe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "taxes" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "taux" DECIMAL(5,2) NOT NULL,
    "assiette" "AssietteTaxe" NOT NULL,
    "sens" "SensTaxe" NOT NULL DEFAULT 'AJOUTEE',
    "ordre" INTEGER NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "taxes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sequences_documents" (
    "id" SERIAL NOT NULL,
    "type_document" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "prefixe" TEXT NOT NULL,
    "format" TEXT NOT NULL DEFAULT '{PREFIXE}-{AAAA}-{NUM}',
    "longueur_numero" INTEGER NOT NULL DEFAULT 4,
    "prochain_numero" INTEGER NOT NULL DEFAULT 1,
    "remise_a_zero_annuelle" BOOLEAN NOT NULL DEFAULT true,
    "annee_courante" INTEGER NOT NULL,

    CONSTRAINT "sequences_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_audit" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "utilisateur_id" TEXT,
    "action" TEXT NOT NULL,
    "entite" TEXT NOT NULL,
    "entite_id" TEXT,
    "details" JSONB,

    CONSTRAINT "journal_audit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateurs_email_key" ON "utilisateurs"("email");

-- CreateIndex
CREATE UNIQUE INDEX "taxes_code_key" ON "taxes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "sequences_documents_type_document_key" ON "sequences_documents"("type_document");

-- CreateIndex
CREATE INDEX "journal_audit_entite_entite_id_idx" ON "journal_audit"("entite", "entite_id");

-- CreateIndex
CREATE INDEX "journal_audit_date_idx" ON "journal_audit"("date");

-- AddForeignKey
ALTER TABLE "journal_audit" ADD CONSTRAINT "journal_audit_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateurs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
