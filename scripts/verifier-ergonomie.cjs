/* eslint-disable @typescript-eslint/no-require-imports -- script Node autonome (Playwright), hors application */
// Vérification d'ergonomie : parcourt toutes les pages du menu (et les formulaires de création)
// sur trois tailles d'écran et signale tout ce qui déborde (barre de défilement dans le menu,
// tableau plus large que sa carte, page plus large que l'écran).
// Usage : serveur lancé (npm start), puis
//   BASE=http://localhost:3000 EMAIL=admin@… MOT_DE_PASSE=… node scripts/verifier-ergonomie.cjs
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE ?? "http://localhost:3000";
const FORMULAIRES = ["/ventes/nouveau?type=DEVIS", "/achats/nouveau?type=COMMANDE", "/frais/depenses/nouvelle", "/btp/nouveau", "/produits/nouveau", "/tiers/nouveau?nature=CLIENT", "/agenda/evenements/nouveau", "/stock/mouvement?type=ENTREE", "/stock/mouvement?type=SORTIE"];
const ECRANS = [
  ["ordinateur 1366×768", { viewport: { width: 1366, height: 768 } }],
  ["portable 1280×720", { viewport: { width: 1280, height: 720 } }],
  ["téléphone", { ...devices["iPhone 13"] }],
];

(async () => {
  const navigateur = await chromium.launch();
  const problemes = [];
  let pages = null;
  for (const [ecran, options] of ECRANS) {
    const p = await (await navigateur.newContext(options)).newPage();
    await p.goto(`${BASE}/connexion`);
    await p.fill("[name=email]", process.env.EMAIL ?? "");
    await p.fill("[name=motDePasse]", process.env.MOT_DE_PASSE ?? "");
    await Promise.all([p.waitForNavigation(), p.click("button[type=submit]")]);
    if (!pages) {
      const modules = await p.$$eval("aside nav a", (as) => as.map((a) => a.getAttribute("href")));
      const toutes = new Set(["/"]);
      for (const h of modules) {
        toutes.add(h);
        await p.goto(BASE + h);
        for (const o of await p.$$eval('nav[aria-label="Pages du module"] a', (as) => as.map((a) => a.getAttribute("href").split("?")[0]))) toutes.add(o);
      }
      FORMULAIRES.forEach((f) => toutes.add(f));
      // Pages liées à une fiche (ex. PAGES_EN_PLUS=/tiers/fiches/4,/produits/articles/1)
      (process.env.PAGES_EN_PLUS ?? "").split(",").map((x) => x.trim()).filter(Boolean).forEach((x) => toutes.add(x));
      pages = [...toutes];
    }
    for (const u of pages) {
      await p.goto(BASE + u);
      const trouves = await p.evaluate(() => {
        const out = [];
        const menu = document.querySelector("aside nav");
        if (menu && getComputedStyle(menu.closest("aside")).display !== "none" && menu.scrollHeight > menu.clientHeight + 2) out.push(`le menu déborde de ${menu.scrollHeight - menu.clientHeight} px`);
        if (document.documentElement.scrollWidth > window.innerWidth + 2) out.push(`la page est plus large que l'écran`);
        for (const el of document.querySelectorAll("main *")) {
          const cs = getComputedStyle(el);
          if (!["auto", "scroll"].includes(cs.overflowX) || el.closest("nav")) continue;
          if (el.scrollWidth > el.clientWidth + 2) {
            const titre = el.closest("section,[data-slot=card]")?.querySelector("h2,[data-slot=card-title]")?.textContent?.trim();
            out.push(`un tableau${titre ? ` (« ${titre} »)` : ""} déborde de ${el.scrollWidth - el.clientWidth} px`);
          }
        }
        return out;
      });
      trouves.forEach((t) => problemes.push(`${ecran} — ${u} : ${t}`));
    }
  }
  await navigateur.close();
  console.log(problemes.length ? problemes.join("\n") : `Aucun débordement (${pages.length} pages × ${ECRANS.length} écrans).`);
  process.exit(problemes.length ? 1 : 0);
})();
