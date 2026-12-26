import { FileCard, Steps, WebPage, WebPageCompare } from "../kit";

const EM = "#22d96e";

export function LandingGeneriqueContreMarqueMockup() {
  return <WebPageCompare
    title="Le métier doit rester visible"
    description="La page utile montre une vraie scène et une action précise."
    ariaLabel="Deux pages comparent une promesse générique à une commande de bouquet concrète."
    accent={EM}
    beforeTitle="Interchangeable"
    afterTitle="Maison Lila"
    before={{
      url: "maison-lila.fr",
      nav: "Maison Lila",
      eyebrow: "Innovation",
      heading: "Réinventez votre expérience",
      subtitle: "Des solutions innovantes pour vos besoins",
      button: "Commencer",
    }}
    after={{
      url: "maison-lila.fr",
      nav: "Maison Lila",
      heading: "Ton bouquet prêt demain matin",
      subtitle: "Choisis l'occasion. Maison Lila te rappelle avant la composition.",
      button: "Commander un bouquet",
      photo: "fleuriste",
    }}
  />;
}



export function BriefPhotoAnnoteMockup() {
  return <FileCard
    title="Le brief pointe vers l'image"
    description="Chaque ligne du brief désigne une zone visible de la photo."
    legend="Si une ligne ne se voit pas dans l'image, elle n'a rien à faire dans le brief."
    ariaLabel="Un brief de photo décrit une tasse noire mate : cadrage serré, lumière de fenêtre, matières nommées, zone réservée au titre, format du site et refus de logo."
    accent={EM}
    filename="brief-photo-tasse.md"
    tool="OpenAI + Gemini"
    lines={[
      { text: "# Tasse noire mate", tone: "heading" },
      { text: "Cadrage : plan serré, la tasse au centre" },
      { text: "Lumière : fenêtre à gauche, ombres douces" },
      { text: "Matières : céramique mate, bois sombre" },
      { text: "Zone de texte : en haut à gauche, pour le titre" },
      { text: "Format : celui du site, seize neuvièmes" },
      { text: "Refus : pas de logo, pas de texte dans l'image" },
    ]}
    annotations={[
      { line: 1, label: "Sujet reconnaissable" },
      { line: 2, label: "Cadrage choisi" },
      { line: 3, label: "Lumière cohérente" },
      { line: 4, label: "Matières nommées" },
      { line: 5, label: "Espace réservé au titre" },
      { line: 7, label: "Refus visibles" },
    ]}
  />;
}




