-- Rôles personnalisables : l'énumération "Role" devient une table, sans perte de données.

-- 1. Table des rôles
CREATE TABLE "roles" (
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "description" TEXT,
    "systeme" BOOLEAN NOT NULL DEFAULT false,
    "de_base" BOOLEAN NOT NULL DEFAULT false,
    "droits_initialises" BOOLEAN NOT NULL DEFAULT false,
    "ordre" INTEGER NOT NULL DEFAULT 100,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("code")
);

-- 2. Rôles de base (les existants gardent leurs droits ; Secrétariat et Chef de chantier
--    recevront les droits par défaut des modules au prochain « modules:droits »)
INSERT INTO "roles" ("code", "libelle", "description", "systeme", "de_base", "droits_initialises", "ordre") VALUES
  ('ADMIN', 'Administrateur', 'Gestion technique de l''application. Tous les droits, y compris utilisateurs et droits.', true, true, true, 10),
  ('DG', 'Direction générale (DG)', 'Direction générale. Tous les droits, y compris utilisateurs et droits.', true, true, true, 20),
  ('DIRECTION', 'Direction', 'Autres membres de la direction.', false, true, true, 30),
  ('COMMERCIAL', 'Commercial', 'Prospection, clients, devis.', false, true, true, 40),
  ('COMPTABLE', 'Comptabilité', 'Factures, règlements, fournisseurs, frais, trésorerie.', false, true, true, 50),
  ('SECRETARIAT', 'Secrétariat', 'Accueil, courriers, agenda, saisie des fiches.', false, true, false, 60),
  ('TECHNIQUE', 'Technique / Chantier', 'Bureau d''études, suivi technique, stock.', false, true, true, 70),
  ('CHEF_CHANTIER', 'Chef de chantier', 'Conduite des chantiers : réunions, avancement, approvisionnements.', false, true, false, 80),
  ('LECTURE', 'Consultation seule', 'Consultation uniquement (stagiaire, auditeur…).', false, true, true, 90);

-- 3. Colonnes "role" : de l'énumération vers du texte, puis clés étrangères
ALTER TABLE "utilisateurs" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "utilisateurs" ALTER COLUMN "role" TYPE TEXT USING "role"::text;
ALTER TABLE "utilisateurs" ALTER COLUMN "role" SET DEFAULT 'LECTURE';
ALTER TABLE "droits_roles" ALTER COLUMN "role" TYPE TEXT USING "role"::text;
DROP TYPE "Role";

ALTER TABLE "utilisateurs" ADD CONSTRAINT "utilisateurs_role_fkey" FOREIGN KEY ("role") REFERENCES "roles"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "droits_roles" ADD CONSTRAINT "droits_roles_role_fkey" FOREIGN KEY ("role") REFERENCES "roles"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- 4. Droits individuels (exceptions par utilisateur)
CREATE TABLE "droits_utilisateurs" (
    "utilisateur_id" TEXT NOT NULL,
    "permission_code" TEXT NOT NULL,
    "accorde" BOOLEAN NOT NULL,

    CONSTRAINT "droits_utilisateurs_pkey" PRIMARY KEY ("utilisateur_id","permission_code")
);
ALTER TABLE "droits_utilisateurs" ADD CONSTRAINT "droits_utilisateurs_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateurs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "droits_utilisateurs" ADD CONSTRAINT "droits_utilisateurs_permission_code_fkey" FOREIGN KEY ("permission_code") REFERENCES "permissions"("code") ON DELETE CASCADE ON UPDATE CASCADE;
