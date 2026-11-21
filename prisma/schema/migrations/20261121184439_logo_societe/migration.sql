/*
  Warnings:

  - You are about to drop the column `logo_url` on the `societe` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "societe" DROP COLUMN "logo_url",
ADD COLUMN     "logo" BYTEA,
ADD COLUMN     "logo_modifie_le" TIMESTAMP(3),
ADD COLUMN     "logo_type" TEXT;
