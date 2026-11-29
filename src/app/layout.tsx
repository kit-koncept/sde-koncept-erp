import type { Metadata } from "next";
import "@fontsource-variable/urbanist";
import "./globals.css";

export const metadata: Metadata = {
  title: "SDE Koncept — Gestion",
  description: "ERP/CRM SDE Koncept",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
