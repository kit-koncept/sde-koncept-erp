-- CreateTable
CREATE TABLE "messagerie" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "hote" TEXT NOT NULL,
    "port" INTEGER NOT NULL DEFAULT 465,
    "securise" BOOLEAN NOT NULL DEFAULT true,
    "utilisateur" TEXT NOT NULL,
    "mot_de_passe_chiffre" TEXT NOT NULL,
    "expediteur_nom" TEXT NOT NULL,
    "expediteur_email" TEXT NOT NULL,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "modifie_par_id" TEXT,

    CONSTRAINT "messagerie_pkey" PRIMARY KEY ("id")
);
