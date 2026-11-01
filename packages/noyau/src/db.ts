import { PrismaClient } from "@prisma/client";

// Une seule instance Prisma, réutilisée entre les rechargements à chaud en dev.
const globalPourPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalPourPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalPourPrisma.prisma = db;
