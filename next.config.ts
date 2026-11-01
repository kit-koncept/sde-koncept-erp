import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // bcryptjs et Prisma tournent uniquement côté serveur (Node.js).
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
