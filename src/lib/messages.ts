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
};

export function texteMessage(code: string | string[] | undefined): string | undefined {
  if (typeof code !== "string") return undefined;
  return MESSAGES[code] ?? code;
}
