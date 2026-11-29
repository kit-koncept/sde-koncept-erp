-- CreateEnum
CREATE TYPE "FraisFamille" AS ENUM ('STRUCTURE', 'PERSONNEL', 'COMMERCIAL', 'DEPLACEMENT', 'COMMUNICATION', 'RD', 'IMPOTS', 'FINANCIER', 'CHANTIER', 'AUTRE');

-- CreateEnum
CREATE TYPE "FraisStatutDepense" AS ENUM ('A_PAYER', 'PAYE', 'ANNULE');

-- CreateEnum
CREATE TYPE "FraisFrequence" AS ENUM ('MENSUELLE', 'TRIMESTRIELLE', 'SEMESTRIELLE', 'ANNUELLE');

-- CreateEnum
CREATE TYPE "FraisStatutBulletin" AS ENUM ('BROUILLON', 'VALIDE', 'PAYE');

-- CreateEnum
CREATE TYPE "FraisBaseCommission" AS ENUM ('ENCAISSE', 'FACTURE');

-- CreateEnum
CREATE TYPE "FraisStatutCommission" AS ENUM ('A_PAYER', 'PAYE');

-- CreateTable
CREATE TABLE "frais_categories" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "famille" "FraisFamille" NOT NULL,
    "directe" BOOLEAN NOT NULL DEFAULT false,
    "ordre" INTEGER NOT NULL DEFAULT 500,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "frais_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_depenses" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "categorie_id" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,
    "montant_ht" DECIMAL(14,0) NOT NULL,
    "montant_ttc" DECIMAL(14,0) NOT NULL,
    "fournisseur_id" INTEGER,
    "beneficiaire" TEXT,
    "reference_piece" TEXT,
    "chantier_id" INTEGER,
    "client_id" INTEGER,
    "engage_par_id" TEXT,
    "statut" "FraisStatutDepense" NOT NULL DEFAULT 'A_PAYER',
    "date_echeance" TIMESTAMP(3),
    "paye_le" TIMESTAMP(3),
    "mode_paiement" TEXT,
    "compte_id" INTEGER,
    "recurrence_id" INTEGER,
    "justificatif_nom" TEXT,
    "justificatif_type" TEXT,
    "justificatif" BYTEA,
    "notes" TEXT,
    "cree_par_id" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "frais_depenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_recurrences" (
    "id" SERIAL NOT NULL,
    "libelle" TEXT NOT NULL,
    "categorie_id" INTEGER NOT NULL,
    "montant_ht" DECIMAL(14,0) NOT NULL,
    "montant_ttc" DECIMAL(14,0) NOT NULL,
    "frequence" "FraisFrequence" NOT NULL DEFAULT 'MENSUELLE',
    "jour" INTEGER NOT NULL DEFAULT 5,
    "debut" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3),
    "fournisseur_id" INTEGER,
    "beneficiaire" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "frais_recurrences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_employes" (
    "id" SERIAL NOT NULL,
    "matricule" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT,
    "poste" TEXT,
    "utilisateur_id" TEXT,
    "telephone" TEXT,
    "numero_cnss" TEXT,
    "date_embauche" TIMESTAMP(3),
    "date_sortie" TIMESTAMP(3),
    "type_contrat" TEXT,
    "salaire_base" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "prime_transport" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "prime_logement" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "autres_primes" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "mode_paiement" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "frais_employes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_cotisations" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "taux_salarie" DECIMAL(6,3) NOT NULL DEFAULT 0,
    "taux_employeur" DECIMAL(6,3) NOT NULL DEFAULT 0,
    "plafond" DECIMAL(14,0),
    "ordre" INTEGER NOT NULL DEFAULT 100,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "frais_cotisations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_bulletins" (
    "id" SERIAL NOT NULL,
    "employe_id" INTEGER NOT NULL,
    "mois" TEXT NOT NULL,
    "salaire_base" DECIMAL(14,0) NOT NULL,
    "primes" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "heures_sup" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "indemnites" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "brut" DECIMAL(14,0) NOT NULL,
    "cotisations_salarie" DECIMAL(14,0) NOT NULL,
    "cotisations_employeur" DECIMAL(14,0) NOT NULL,
    "impot" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "avances" DECIMAL(14,0) NOT NULL DEFAULT 0,
    "net" DECIMAL(14,0) NOT NULL,
    "cout_employeur" DECIMAL(14,0) NOT NULL,
    "detail" JSONB NOT NULL DEFAULT '[]',
    "statut" "FraisStatutBulletin" NOT NULL DEFAULT 'BROUILLON',
    "paye_le" TIMESTAMP(3),
    "mode_paiement" TEXT,
    "compte_id" INTEGER,
    "notes" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "frais_bulletins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_regles_commission" (
    "id" SERIAL NOT NULL,
    "utilisateur_id" TEXT NOT NULL,
    "taux" DECIMAL(5,2) NOT NULL,
    "base" "FraisBaseCommission" NOT NULL DEFAULT 'ENCAISSE',
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "frais_regles_commission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "frais_commissions" (
    "id" SERIAL NOT NULL,
    "utilisateur_id" TEXT NOT NULL,
    "mois" TEXT NOT NULL,
    "base" "FraisBaseCommission" NOT NULL,
    "assiette" DECIMAL(14,0) NOT NULL,
    "taux" DECIMAL(5,2) NOT NULL,
    "montant" DECIMAL(14,0) NOT NULL,
    "detail" JSONB NOT NULL DEFAULT '[]',
    "statut" "FraisStatutCommission" NOT NULL DEFAULT 'A_PAYER',
    "paye_le" TIMESTAMP(3),
    "compte_id" INTEGER,
    "mode_paiement" TEXT,
    "calcule_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "frais_commissions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "frais_categories_nom_key" ON "frais_categories"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "frais_depenses_numero_key" ON "frais_depenses"("numero");

-- CreateIndex
CREATE INDEX "frais_depenses_date_idx" ON "frais_depenses"("date");

-- CreateIndex
CREATE INDEX "frais_depenses_categorie_id_date_idx" ON "frais_depenses"("categorie_id", "date");

-- CreateIndex
CREATE INDEX "frais_depenses_statut_idx" ON "frais_depenses"("statut");

-- CreateIndex
CREATE INDEX "frais_depenses_chantier_id_idx" ON "frais_depenses"("chantier_id");

-- CreateIndex
CREATE UNIQUE INDEX "frais_employes_matricule_key" ON "frais_employes"("matricule");

-- CreateIndex
CREATE UNIQUE INDEX "frais_employes_utilisateur_id_key" ON "frais_employes"("utilisateur_id");

-- CreateIndex
CREATE UNIQUE INDEX "frais_cotisations_code_key" ON "frais_cotisations"("code");

-- CreateIndex
CREATE INDEX "frais_bulletins_mois_idx" ON "frais_bulletins"("mois");

-- CreateIndex
CREATE UNIQUE INDEX "frais_bulletins_employe_id_mois_key" ON "frais_bulletins"("employe_id", "mois");

-- CreateIndex
CREATE UNIQUE INDEX "frais_regles_commission_utilisateur_id_key" ON "frais_regles_commission"("utilisateur_id");

-- CreateIndex
CREATE UNIQUE INDEX "frais_commissions_utilisateur_id_mois_key" ON "frais_commissions"("utilisateur_id", "mois");

-- AddForeignKey
ALTER TABLE "frais_depenses" ADD CONSTRAINT "frais_depenses_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "frais_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "frais_depenses" ADD CONSTRAINT "frais_depenses_recurrence_id_fkey" FOREIGN KEY ("recurrence_id") REFERENCES "frais_recurrences"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "frais_recurrences" ADD CONSTRAINT "frais_recurrences_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "frais_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "frais_bulletins" ADD CONSTRAINT "frais_bulletins_employe_id_fkey" FOREIGN KEY ("employe_id") REFERENCES "frais_employes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Catégories de départ (modifiables dans Frais & charges → Catégories)
INSERT INTO "frais_categories" ("nom", "famille", "directe", "ordre") VALUES
  ('Loyer et charges locatives', 'STRUCTURE', false, 10), ('Électricité et eau', 'STRUCTURE', false, 20),
  ('Internet et téléphone', 'STRUCTURE', false, 30), ('Assurances', 'STRUCTURE', false, 40),
  ('Fournitures de bureau', 'STRUCTURE', false, 50), ('Entretien et réparations', 'STRUCTURE', false, 60),
  ('Primes et gratifications', 'PERSONNEL', false, 10), ('Formation du personnel', 'PERSONNEL', false, 20),
  ('Apporteurs d''affaires', 'COMMERCIAL', true, 10), ('Cadeaux et réceptions clients', 'COMMERCIAL', false, 20),
  ('Carburant', 'DEPLACEMENT', false, 10), ('Missions et hébergement', 'DEPLACEMENT', false, 20), ('Billets d''avion / transport', 'DEPLACEMENT', false, 30), ('Entretien véhicules', 'DEPLACEMENT', false, 40),
  ('Publicité et impression', 'COMMUNICATION', false, 10), ('Site web et réseaux sociaux', 'COMMUNICATION', false, 20),
  ('Études et essais', 'RD', false, 10), ('Logiciels et abonnements', 'RD', false, 20),
  ('Patente et licences', 'IMPOTS', false, 10), ('Impôts et taxes divers', 'IMPOTS', false, 20), ('Timbres et frais administratifs', 'IMPOTS', false, 30),
  ('Frais bancaires', 'FINANCIER', false, 10), ('Intérêts et agios', 'FINANCIER', false, 20),
  ('Location d''engins', 'CHANTIER', true, 10), ('Main d''œuvre journalière', 'CHANTIER', true, 20), ('Transport de matériaux', 'CHANTIER', true, 30), ('Petites dépenses de chantier', 'CHANTIER', true, 40)
ON CONFLICT ("nom") DO NOTHING;

-- Cotisations sociales indicatives : À FAIRE VÉRIFIER PAR LE COMPTABLE (taux et plafonds en vigueur)
INSERT INTO "frais_cotisations" ("code", "libelle", "taux_salarie", "taux_employeur", "plafond", "ordre") VALUES
  ('CNSS', 'CNSS (pension, risques professionnels, prestations familiales)', 2.5, 16, 1500000, 10),
  ('CNAMGS', 'CNAMGS (assurance maladie)', 2, 4.1, NULL, 20)
ON CONFLICT ("code") DO NOTHING;
