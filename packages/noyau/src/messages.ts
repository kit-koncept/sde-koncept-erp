// Messages affichés après une action (passés dans l'URL par un code court).
const MESSAGES: Record<string, string> = {
  // Succès
  enregistre: "Modifications enregistrées.",
  cree: "Élément créé.",
  "mot-de-passe-change": "Mot de passe modifié.",
  "mot-de-passe-reinitialise": "Mot de passe réinitialisé. L'utilisateur devra le changer à sa prochaine connexion.",
  // Erreurs
  "acces-refuse": "Vous n'avez pas les droits pour accéder à cette page.",
  identifiants: "Email ou mot de passe incorrect.",
  "compte-inactif": "Ce compte est désactivé. Contactez l'administrateur.",
  invalide: "Certaines informations sont invalides. Vérifiez le formulaire.",
  "email-existe": "Un utilisateur utilise déjà cet email.",
  "mot-de-passe-faible": "Le mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre.",
  "mot-de-passe-actuel": "Le mot de passe actuel est incorrect.",
  "mots-de-passe-differents": "Les deux nouveaux mots de passe ne correspondent pas.",
  "dernier-admin": "Impossible : il doit rester au moins un administrateur actif.",
  "code-existe": "Ce code existe déjà.",
  "logo-enregistre": "Logo enregistré.",
  "role-cree": "Rôle créé. Cochez maintenant ses droits ci-dessous, puis enregistrez.",
  "role-supprime": "Rôle supprimé.",
  "role-existe": "Un rôle porte déjà ce nom.",
  "role-systeme": "Les rôles Administrateur et Direction générale ne sont pas modifiables.",
  "role-de-base": "Un rôle de base ne peut pas être supprimé (vous pouvez le désactiver).",
  "role-utilise": "Des utilisateurs ont encore ce rôle : changez-leur de rôle d'abord.",
  "droits-utilisateur": "Droits de l'utilisateur enregistrés.",
  introuvable: "Élément introuvable.",
  "compte-cree": "Compte de trésorerie créé.",
  "libelle-existe": "Ce libellé est déjà utilisé.",
  "lignes-invalides": "Une ligne est invalide : vérifiez désignations, quantités et prix.",
  "lignes-vides": "Ajoutez au moins une ligne avec un montant.",
  "fichier-format": "Format de fichier non accepté (PDF, image, Word, Excel ou texte).",
  "fichier-taille": "Fichier trop lourd : 5 Mo maximum.",
  "fichier-absent": "Choisissez un fichier.",
  "statut-interdit": "Cette action n'est pas possible dans l'état actuel du document.",
  supprime: "Élément supprimé.",
  valide: "Document validé.",
  annule: "Document annulé.",
  "reglement-ajoute": "Règlement enregistré.",
  "reglement-supprime": "Règlement supprimé.",
  "montant-invalide": "Montant invalide.",
  "logo-supprime": "Logo supprimé.",
  "logo-absent": "Choisissez un fichier image.",
  "logo-format": "Format non accepté : utilisez une image PNG, JPEG ou WebP.",
  "logo-taille": "Image trop lourde : 1 Mo maximum.",
};

export function texteMessage(code: string | string[] | undefined): string | undefined {
  if (typeof code !== "string") return undefined;
  return MESSAGES[code] ?? code;
}
