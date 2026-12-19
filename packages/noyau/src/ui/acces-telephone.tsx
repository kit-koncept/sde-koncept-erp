import "server-only";
// Encart « Sur votre téléphone » : adresse de l'application sur le Wi-Fi du bureau + QR code à scanner.
import os from "node:os";
import QRCode from "qrcode";
import { headers } from "next/headers";

/** Adresses IPv4 du PC sur le réseau (Wi-Fi / câble), adresses privées de bureau en premier. */
function adressesLocales(): string[] {
  const toutes = Object.values(os.networkInterfaces())
    .flat()
    .filter((i): i is os.NetworkInterfaceInfo => !!i && i.family === "IPv4" && !i.internal && !i.address.startsWith("169.254."))
    .map((i) => i.address);
  const privee = (a: string) => /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a);
  return [...toutes.filter(privee), ...toutes.filter((a) => !privee(a))];
}

/** Adresse publique quand l'application est en ligne (Vercel ou APP_URL), sinon null (PC du bureau). */
function adressePublique(): string | null {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return null;
}

export async function AccesTelephone({ chemin = "/" }: { chemin?: string }) {
  const h = await headers();
  const hote = h.get("host") ?? "";
  const port = hote.includes(":") ? hote.split(":").pop() : "3000";
  const publique = adressePublique();
  const ip = publique ? null : adressesLocales()[0];
  if (!publique && !ip)
    return (
      <p className="text-sm text-muted-foreground">
        Ce PC n&apos;est pas relié à un réseau local : branchez-le au Wi-Fi du
        bureau pour y accéder depuis un téléphone.
      </p>
    );
  const url = publique ? `${publique}${chemin}` : `http://${ip}:${port}${chemin}`;
  const qr = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    color: { dark: "#26233a", light: "#ffffff" },
  });
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div
        className="h-36 w-36 shrink-0 rounded-2xl bg-white p-2 shadow-sm [&>svg]:h-full [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: qr }}
      />
      <div className="min-w-0 space-y-1.5 text-sm">
        <p className="font-semibold text-foreground">
          Scannez ce code avec l&apos;appareil photo du téléphone
        </p>
        <p className="break-all font-mono text-accent-foreground">{url}</p>
        <p className="text-xs text-muted-foreground">
          {publique
            ? "Fonctionne partout avec une connexion internet. "
            : "Le téléphone doit être connecté au Wi-Fi du bureau, et ce PC allumé avec l'application ouverte. "}
          Astuce : une fois la page ouverte, « Ajouter à l&apos;écran d&apos;accueil » la transforme en icône comme une
          application.
        </p>
      </div>
    </div>
  );
}
