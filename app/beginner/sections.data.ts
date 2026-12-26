export const SECTIONS = [
  {
    id: "mindset",
    num: "01",
    label: "Arrête de réfléchir, va voir",
    summary: "Une peur transformée en petit test, avec une date",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "role",
    num: "02",
    label: "Prends la place avant de te sentir prêt",
    summary: "Une phrase qui dit qui tu es, et trois gestes qui la rendent vraie",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "vision",
    num: "03",
    label: "Vois loin, travaille sur ta semaine",
    summary: "Une journée dans trois ans, et le premier morceau pour lundi",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "bruit",
    num: "04",
    label: "Écoute tes clients, laisse parler la tribune",
    summary: "Une liste courte de gens qui ont le droit de te faire changer d'avis",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "methode-ia",
    num: "05",
    label: "Pars du résultat, et remonte",
    summary: "La carte complète d'un travail, avec l'IA à sa place dedans",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "masse",
    num: "06",
    label: "Commence là où les autres s'arrêtent",
    summary: "Un travail repris jusqu'à ce qu'on ne puisse plus le confondre",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "psychologie",
    num: "07",
    label: "Les gens ne disent pas ce qu'ils veulent",
    summary: "La vraie raison derrière une demande, et la question pour la vérifier",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "vente",
    num: "08",
    label: "Vends comme un bon médecin",
    summary: "Quatre questions pour ton prochain appel et une offre qu'on peut refuser",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "copywriting",
    num: "09",
    label: "Écris comme si elle était en face",
    summary: "Un message complet, écrit avec les mots de tes clients",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "marketing",
    num: "10",
    label: "Fais lever la tête à la bonne personne",
    summary: "Une idée de contenu, trois formats et une semaine que tu peux tenir",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "penser",
    num: "11",
    label: "Décide avant de demander à l'IA",
    summary: "Une page qui dit quoi construire, pour qui, et ce qui prouve que ça marche",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "environnement",
    num: "12",
    label: "Ce qui se passe quand tu appuies sur Entrée",
    summary: "Un dossier de contexte et un vrai test sur cinq cas",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "visuels",
    num: "13",
    label: "Fais une image qui ne ressemble qu'à toi",
    summary: "Quatre références, un brief d'image et tes règles dans un fichier",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "site-web",
    num: "14",
    label: "Fabrique une page que les gens comprennent",
    summary: "Ton premier écran construit, testé sur un vrai téléphone",
    illustrationId: "fondations-tech-foundation",
  },
  {
    id: "url",
    num: "15",
    label: "Mets ton site en ligne et donne les clés",
    summary: "Une adresse qui marche, et un client qui possède ses comptes",
    illustrationId: "fondations-tech-foundation",
  },
] as const;

export const ANGLE_MORT = {
  id: "angle-mort",
  num: "16",
  label: "Ce qui te reste une fois que c'est livré",
  summary: "Ton premier dossier réutilisable, tiré d'un vrai projet",
  illustrationId: "fondations-tech-foundation",
} as const;

/** Le socle : la tête, la méthode et les gens. Le reste est le projet, de l'idée à l'adresse. */
export const SOCLE_COUNT = SECTIONS.findIndex(({ id }) => id === "penser");

export type BeginnerSectionId = (typeof SECTIONS)[number]["id"] | typeof ANGLE_MORT.id;

export function findSectionIndex(id: string): number {
  return SECTIONS.findIndex((s) => s.id === id);
}
