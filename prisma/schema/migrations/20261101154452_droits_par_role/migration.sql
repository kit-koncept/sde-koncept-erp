-- CreateTable
CREATE TABLE "permissions" (
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "module" TEXT NOT NULL,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "droits_roles" (
    "role" "Role" NOT NULL,
    "permission_code" TEXT NOT NULL,

    CONSTRAINT "droits_roles_pkey" PRIMARY KEY ("role","permission_code")
);

-- AddForeignKey
ALTER TABLE "droits_roles" ADD CONSTRAINT "droits_roles_permission_code_fkey" FOREIGN KEY ("permission_code") REFERENCES "permissions"("code") ON DELETE CASCADE ON UPDATE CASCADE;
