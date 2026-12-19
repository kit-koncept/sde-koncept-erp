"use client";
// Préréglages : remplissent le serveur, le port et la sécurité des fournisseurs courants.

const PRESETS = [
  { nom: "Gmail / Google Workspace", hote: "smtp.gmail.com", port: 465, securise: "ssl" },
  { nom: "Outlook / Microsoft 365", hote: "smtp.office365.com", port: 587, securise: "starttls" },
  { nom: "Hébergeur du site (OVH…)", hote: "ssl0.ovh.net", port: 465, securise: "ssl" },
];

export function Prereglages() {
  const appliquer = (p: (typeof PRESETS)[number]) => {
    const f = document.querySelector<HTMLFormElement>("form");
    if (!f) return;
    (f.elements.namedItem("hote") as HTMLInputElement).value = p.hote;
    (f.elements.namedItem("port") as HTMLInputElement).value = String(p.port);
    (f.elements.namedItem("securise") as HTMLSelectElement).value = p.securise;
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">Préréglages :</span>
      {PRESETS.map((p) => (
        <button key={p.nom} type="button" onClick={() => appliquer(p)} className="rounded-full border border-border bg-white px-3 py-1 font-semibold text-foreground hover:bg-muted">
          {p.nom}
        </button>
      ))}
    </div>
  );
}
