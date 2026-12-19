"use client";
// Cloche de l'en-tête : alertes personnelles (rendez-vous qui approchent…), rafraîchies chaque minute.
// Sur l'ordinateur, une notification système s'affiche pour chaque nouvelle alerte (si autorisée).

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icone } from "./icones";
import { cn } from "./shadcn/utils";

type Notif = { cle: string; titre: string; detail?: string; quand: string; lien: string };
const VUES = "sdek-notifications-vues";

function lireVues(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(VUES) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}
function ecrireVues(v: Set<string>) {
  try {
    localStorage.setItem(VUES, JSON.stringify([...v].slice(-300)));
  } catch {
    /* stockage indisponible : sans conséquence */
  }
}

const heure = (iso: string) => {
  const d = new Date(iso);
  const auj = new Date();
  const memeJour = d.toDateString() === auj.toDateString();
  return memeJour
    ? `Aujourd'hui ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
    : d.toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export function Cloche({ agenda }: { agenda?: string | null }) {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const [autorisation, setAutorisation] = useState<NotificationPermission | "indisponible">("indisponible");
  const zone = useRef<HTMLDivElement>(null);

  const charger = useCallback(async () => {
    try {
      const r = await fetch("/api/notifications", { cache: "no-store" });
      if (!r.ok) return;
      const { notifications } = (await r.json()) as { notifications: Notif[] };
      setNotifs(notifications);
      // Notification système pour les alertes jamais montrées sur cet appareil
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const vues = lireVues();
        for (const n of notifications.filter((x) => !vues.has(x.cle))) {
          const notif = new Notification(n.titre, { body: [heure(n.quand), n.detail].filter(Boolean).join(" · "), tag: n.cle });
          notif.onclick = () => {
            window.focus();
            window.location.href = n.lien;
          };
          vues.add(n.cle);
        }
        ecrireVues(vues);
      }
    } catch {
      /* hors ligne : on réessaiera */
    }
  }, []);

  useEffect(() => {
    setAutorisation(typeof Notification === "undefined" || !window.isSecureContext ? "indisponible" : Notification.permission);
    charger();
    const t = setInterval(charger, 60_000);
    return () => clearInterval(t);
  }, [charger]);

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: MouseEvent) => zone.current && !zone.current.contains(e.target as Node) && setOuvert(false);
    document.addEventListener("mousedown", fermer);
    return () => document.removeEventListener("mousedown", fermer);
  }, [ouvert]);

  const n = notifs.length;
  return (
    <div ref={zone} className="relative">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-label={n ? `${n} alerte(s)` : "Alertes"}
        aria-expanded={ouvert}
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground/70 shadow-sm transition hover:text-foreground"
      >
        <Icone nom="cloche" className="h-[18px] w-[18px]" />
        {n > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">{n > 9 ? "9+" : n}</span>}
      </button>
      {ouvert && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-bold text-foreground">Alertes</span>
            {agenda && (
              <Link href={agenda} onClick={() => setOuvert(false)} className="text-xs font-semibold text-accent-foreground hover:underline">
                Ouvrir l&apos;agenda
              </Link>
            )}
          </div>
          {n === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">Aucune alerte pour le moment.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-border overflow-auto">
              {notifs.map((x) => (
                <li key={x.cle}>
                  <Link href={x.lien} onClick={() => setOuvert(false)} className="block px-4 py-3 hover:bg-muted">
                    <span className="block text-sm font-semibold text-foreground">{x.titre}</span>
                    <span className="block text-xs text-muted-foreground">
                      {heure(x.quand)}
                      {x.detail ? ` · ${x.detail}` : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {autorisation === "default" && (
            <button
              type="button"
              onClick={async () => setAutorisation(await Notification.requestPermission())}
              className={cn("w-full border-t border-border px-4 py-2.5 text-left text-xs font-semibold text-accent-foreground hover:bg-accent")}
            >
              Recevoir aussi une notification sur cet ordinateur
            </button>
          )}
        </div>
      )}
    </div>
  );
}
