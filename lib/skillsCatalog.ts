export type SkillAccess = "free" | "beginner" | "full";

export type SkillCategory = "recherche" | "produit" | "design" | "backend" | "site-web" | "motion";

export const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  recherche: "Recherche marché",
  produit: "Cadrage produit",
  design: "Design",
  backend: "Backend & sécurité",
  "site-web": "Site web",
  motion: "Motion design",
};

export type SkillCatalogItem = {
  slug: string;
  title: string;
  description: string;
  access: SkillAccess;
  fileName: string;
  category: SkillCategory;
  /** Archive dont l'assistant peut lire le SKILL.md avec get_skill. */
  assistantReadsEntry?: true;
};

// Catalogue v2 figé. Il reste la source de compatibilité des lecteurs déjà déployés.
export const SKILLS_CATALOG_V2: SkillCatalogItem[] = [
  {
    slug: "deep-research-vertical",
    title: "Deep Research Verticale",
    description:
      "Sais si ta niche vaut le coup avant d'y toucher : marché, personas, douleurs réelles et angles déjà prouvés par tes concurrents, en un verdict feu vert/orange/rouge.",
    access: "beginner",
    fileName: "deep-research-vertical.zip",
    category: "recherche",
  },
  {
    slug: "oracle-by-orsayn",
    title: "ORACLE by Orsayn",
    description:
      "Le chef d'orchestre avant le code : interview fondatrice, documents et capacités bien rangés, data, sécurité, UX, copy, GTM. Ensuite, il délègue aux bons skills.",
    access: "full",
    fileName: "oracle-by-orsayn.zip",
    category: "produit",
  },
  {
    slug: "ux-ui-design",
    title: "UX/UI Design Premium",
    description:
      "Pars de tes sites et images de référence pour construire une direction adaptée à ton projet : analyse mesurée, copywriting, tokens, icônes et audit des états réels.",
    access: "beginner",
    fileName: "ux-ui-design.zip",
    category: "design",
  },
  {
    slug: "apple-design-skills",
    title: "Apple Design Skills",
    description:
      "Un bundle de 6 skills pour concevoir des interfaces au niveau d'usage d'Apple : squelette de page mesuré, composants codés, typographie, couleurs, mouvement et contrôles.",
    access: "full",
    fileName: "apple-design-skills.zip",
    category: "design",
  },
  {
    slug: "backend-orsayn",
    title: "Backend Orsayn",
    description:
      "T'évite de faire fuiter les données de tes clients : audite un backend existant ou en construit un neuf. Auth, RLS, sécurité des agents IA, mapping OWASP inclus.",
    access: "full",
    fileName: "backend-orsayn.zip",
    category: "backend",
  },
  {
    slug: "oracle-site-web",
    title: "ORACLE Site Web + Pack Copy & LP",
    description:
      "Construis un site ou une landing page qui vend : cadrage, pack Copy & LP avec carte de message et hero lisible, vraie recherche marché, SEO/GEO et score Lighthouse 100 visés.",
    access: "beginner",
    fileName: "oracle-site-web.md",
    category: "site-web",
  },
  {
    slug: "code-motion-production",
    title: "Motion Design avec HyperFrames, V1",
    description:
      "Apprends le motion design avec HyperFrames : films narrés, interfaces vivantes, transitions, caméra utile et exports vérifiés, directement en HTML, CSS et JavaScript.",
    access: "beginner",
    fileName: "code-motion-production.zip",
    category: "motion",
  },
];

const PRODUCT_FILM_FACTORY: SkillCatalogItem = {
  slug: "product-film-factory",
  title: "Product Film Factory",
  description:
    "Le workflow complet de motion design pour transformer une scène métier en film produit narré : script, HyperFrames, voix, musique, SFX et rendu vérifié.",
  access: "beginner",
  fileName: "product-film-factory.zip",
  category: "motion",
};

// Catalogue v3 figé. Il reste la source de compatibilité des lecteurs déjà déployés.
export const SKILLS_CATALOG_V3: SkillCatalogItem[] = [
  ...SKILLS_CATALOG_V2,
  PRODUCT_FILM_FACTORY,
];

// Catalogue v4 figé. Product Film Factory ouvre la bibliothèque et le pack
// Motion Design avec HyperFrames, V1 n'est plus proposé dans BUILD.
export const SKILLS_CATALOG_V4: SkillCatalogItem[] = [
  PRODUCT_FILM_FACTORY,
  ...SKILLS_CATALOG_V2.filter((skill) => skill.slug !== "code-motion-production"),
];

const OFFER_SYSTEMS: SkillCatalogItem = {
  slug: "offer-systems",
  title: "Offres Irrésistibles",
  description:
    "Construis, price, audite et présente une offre que ta cible comprend et désire : équation de valeur, mécanisme, preuves, garanties, bonus, paliers de prix et audit. S'appuie sur la recherche marché et la psychologie de la décision.",
  access: "beginner",
  fileName: "offer-systems.zip",
  category: "produit",
};

// Catalogue v5 figé. Offres Irrésistibles rejoint la bibliothèque après la
// recherche marché et le cadrage produit.
export const SKILLS_CATALOG_V5: SkillCatalogItem[] = [
  ...SKILLS_CATALOG_V4,
  OFFER_SYSTEMS,
];

const PREMIUM_ORSAYN_DESIGN: SkillCatalogItem = {
  slug: "premium-orsayn-design",
  title: "Premium Orsayn Design",
  description:
    "La méthode de design pour tes apps, tes pages et tes documents : l'usage d'Apple, ta marque par-dessus. Anatomie, espacements, boutons, typographie, textes, mobile, audit, devis et contrôles avant livraison.",
  access: "beginner",
  fileName: "premium-orsayn-design.zip",
  category: "design",
};

// Catalogue v6 figé. Premium Orsayn Design remplace UX/UI Design Premium, à la même place.
export const SKILLS_CATALOG_V6: SkillCatalogItem[] = SKILLS_CATALOG_V5.map((skill) =>
  skill.slug === "ux-ui-design" ? PREMIUM_ORSAYN_DESIGN : skill
);

// Catalogue v7 courant. ORACLE Site Web passe du fichier unique au dossier complet, avec ses références.
export const SKILLS_CATALOG: SkillCatalogItem[] = SKILLS_CATALOG_V6.map((skill) =>
  skill.slug === "oracle-site-web"
    ? { ...skill, fileName: "oracle-site-web.zip", assistantReadsEntry: true }
    : skill
);

// Les anciens liens et les assistants déjà connectés gardent l'ancien identifiant.
const RENAMED_SKILLS: Record<string, string> = {
  "ux-ui-design": "premium-orsayn-design",
};

export function isAssistantReadable(skill: SkillCatalogItem) {
  return skill.fileName.endsWith(".md") || skill.assistantReadsEntry === true;
}

export function getSkillBySlug(slug: string) {
  const current = RENAMED_SKILLS[slug] ?? slug;
  return SKILLS_CATALOG.find((skill) => skill.slug === current);
}
