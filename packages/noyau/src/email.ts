import "server-only";
// Envoi d'e-mails par la boîte configurée dans Paramètres → Messagerie (SMTP).
// Le mot de passe de la boîte est stocké chiffré (AES-256-GCM, clé dérivée d'AUTH_SECRET).

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import nodemailer from "nodemailer";
import { db } from "./db";

function cle(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET manquant");
  return createHash("sha256").update(`messagerie:${secret}`).digest();
}

/** Chiffre un secret pour le stocker en base (iv.tag.donnees en base64). */
export function chiffrer(texte: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", cle(), iv);
  const donnees = Buffer.concat([c.update(texte, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), donnees].map((b) => b.toString("base64")).join(".");
}

export function dechiffrer(valeur: string): string {
  const [iv, tag, donnees] = valeur.split(".").map((p) => Buffer.from(p, "base64"));
  const d = createDecipheriv("aes-256-gcm", cle(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(donnees), d.final()]).toString("utf8");
}

export type EmailAEnvoyer = {
  a: string[];
  cc?: string[];
  objet: string;
  texte: string;
  /** Adresse de réponse (souvent celle de l'utilisateur qui écrit) */
  repondreA?: string | null;
  pieces?: { nom: string; contenu: Buffer; type?: string }[];
};

export type ResultatEnvoi = { ok: true; id: string } | { ok: false; erreur: "messagerie-absente" | "messagerie-a-ressaisir" | "envoi-impossible"; detail?: string };

/** La messagerie est-elle configurée ? */
export async function messagerieConfiguree(): Promise<boolean> {
  return (await db.messagerie.count()) > 0;
}

/** Adresse e-mail simple (contrôle de forme). */
export const emailValide = (v: string) => /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/.test(v.trim());

/** Échappe le texte pour la version HTML du message. */
const html = (t: string) =>
  `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55;color:#1f1d2e">${t
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>")}</div>`;

export async function envoyerEmail(m: EmailAEnvoyer): Promise<ResultatEnvoi> {
  const conf = await db.messagerie.findUnique({ where: { id: 1 } });
  if (!conf) return { ok: false, erreur: "messagerie-absente" };
  let motDePasse: string;
  try {
    motDePasse = dechiffrer(conf.motDePasseChiffre);
  } catch {
    // Chiffré avec une autre clé AUTH_SECRET (ex. application installée ailleurs) : à ressaisir.
    return { ok: false, erreur: "messagerie-a-ressaisir" };
  }
  try {
    const transport = nodemailer.createTransport({
      host: conf.hote,
      port: conf.port,
      secure: conf.securise,
      auth: { user: conf.utilisateur, pass: motDePasse },
      connectionTimeout: 15_000,
    });
    const info = await transport.sendMail({
      from: { name: conf.expediteurNom, address: conf.expediteurEmail },
      to: m.a,
      cc: m.cc?.length ? m.cc : undefined,
      replyTo: m.repondreA ?? undefined,
      subject: m.objet,
      text: m.texte,
      html: html(m.texte),
      attachments: m.pieces?.map((p) => ({ filename: p.nom, content: p.contenu, contentType: p.type })),
    });
    return { ok: true, id: info.messageId };
  } catch (e) {
    return { ok: false, erreur: "envoi-impossible", detail: e instanceof Error ? e.message.slice(0, 300) : String(e) };
  }
}
