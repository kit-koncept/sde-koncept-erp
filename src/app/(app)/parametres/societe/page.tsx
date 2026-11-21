import { Bouton, Carte, Champ, EnTetePage, Message, ZoneTexte } from "@sdek/noyau/ui";
import { exigerPermission } from "@sdek/noyau/auth/current-user";
import { peut } from "@sdek/noyau/auth/permissions";
import { db } from "@sdek/noyau/db";
import { texteMessage } from "@sdek/noyau/messages";
import { enregistrerLogo, enregistrerSociete, supprimerLogo } from "./actions";

export default async function PageSociete({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const session = await exigerPermission("parametres.voir");
  const { ok, erreur } = await searchParams;
  const s = await db.societe.findUnique({ where: { id: 1 } });
  const lectureSeule = !peut(session, "parametres.gerer");
  const v = (x: string | null | undefined) => x ?? "";

  return (
    <>
      <EnTetePage
        titre="Paramètres de la société"
        sousTitre="Ces informations apparaissent en en-tête et en pied de page de tous les documents."
      />
      <Message ok={texteMessage(ok)} erreur={texteMessage(erreur)} />

      <Carte titre="Logo" className="mb-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex h-24 w-48 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50">
            {s?.logoType ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/societe/logo?v=${s.logoModifieLe?.getTime() ?? 0}`} alt="Logo de la société" className="max-h-20 max-w-44 object-contain" />
            ) : (
              <span className="text-sm text-slate-400">Aucun logo</span>
            )}
          </div>
          {!lectureSeule && (
            <div className="space-y-2">
              <form action={enregistrerLogo} className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  name="logo"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:text-slate-700 hover:file:bg-slate-200"
                />
                <Bouton type="submit">Envoyer le logo</Bouton>
              </form>
              <p className="text-xs text-slate-500">PNG, JPEG ou WebP, 1 Mo maximum. Il apparaît dans le menu, sur la page de connexion et sur les documents.</p>
              {s?.logoType && (
                <form action={supprimerLogo}>
                  <button type="submit" className="text-xs text-red-700 hover:underline">
                    Supprimer le logo
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </Carte>

      <form action={enregistrerSociete} className="space-y-6">
        <fieldset disabled={lectureSeule} className="space-y-6">
          <Carte titre="Identité">
            <div className="grid gap-4 md:grid-cols-2">
              <Champ label="Raison sociale *" name="raisonSociale" defaultValue={v(s?.raisonSociale)} required />
              <Champ label="Forme juridique" name="formeJuridique" defaultValue={v(s?.formeJuridique)} placeholder="SARL, SA…" />
              <Champ label="NIF" name="nif" defaultValue={v(s?.nif)} aide="Numéro d'Identification Fiscale" />
              <Champ label="RCCM" name="rccm" defaultValue={v(s?.rccm)} />
            </div>
          </Carte>

          <Carte titre="Coordonnées">
            <div className="grid gap-4 md:grid-cols-2">
              <Champ label="Adresse" name="adresse" defaultValue={v(s?.adresse)} />
              <Champ label="Boîte postale" name="boitePostale" defaultValue={v(s?.boitePostale)} />
              <Champ label="Ville" name="ville" defaultValue={v(s?.ville)} />
              <Champ label="Pays *" name="pays" defaultValue={s?.pays ?? "Gabon"} required />
              <Champ label="Téléphone" name="telephone" defaultValue={v(s?.telephone)} />
              <Champ label="Email" name="email" type="email" defaultValue={v(s?.email)} />
              <Champ label="Site web" name="siteWeb" defaultValue={v(s?.siteWeb)} />
            </div>
          </Carte>

          <Carte titre="Banque et pied de page">
            <div className="grid gap-4 md:grid-cols-2">
              <Champ label="Banque" name="banque" defaultValue={v(s?.banque)} />
              <Champ label="Coordonnées bancaires (RIB)" name="coordonneesBancaires" defaultValue={v(s?.coordonneesBancaires)} />
              <ZoneTexte label="Associés (noms et coordonnées)" name="associes" defaultValue={v(s?.associes)} />
              <ZoneTexte label="Autres mentions de pied de page" name="mentionsPiedDePage" defaultValue={v(s?.mentionsPiedDePage)} />
            </div>
          </Carte>

          {!lectureSeule && <Bouton type="submit">Enregistrer</Bouton>}
        </fieldset>
      </form>
    </>
  );
}
