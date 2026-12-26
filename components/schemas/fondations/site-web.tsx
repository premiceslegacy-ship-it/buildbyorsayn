import { Funnel, Ladder, Steps, WebPage, WebPageCompare } from "../kit";

const EM = "#22d96e";



export function AnatomiePremierEcranMockup() {
  return <WebPage
    title="Quatre réponses dès le premier écran"
    description="Le regard comprend pour qui, quoi, comment et quel geste faire."
    ariaLabel="Une page de plaquiste répond à quatre questions autour du titre, du sous-titre et du bouton."
    accent={EM}
    page={{
      url: "karim-plaquiste.fr",
      nav: "Karim Plaquiste",
      eyebrow: "Plaquiste à Lyon",
      heading: "Cloisons et faux plafonds à Lyon, selon ton chantier",
      subtitle: "Envoie ton plan et trois photos. Karim te rappelle après étude avec un prix.",
      button: "Recevoir mon prix",
      photo: "plaquiste",
      offer: "Tes photos restent jointes au projet",
    }}
    annotations={[
      { number: 1, target: "heading", label: "Pour qui ?", why: "Le métier, la ville et la situation du chantier sont dans le titre : le bon client se reconnaît tout de suite.", alt: "Le type de chantier dans le titre." },
      { number: 2, target: "image", label: "Quel changement ?", why: "La photo montre l'outil et la matière : c'est du vrai chantier.", alt: "Un avant et après." },
      { number: 3, target: "subtitle", label: "Comment ?", why: "Deux gestes pour le client, un rappel après étude : le fonctionnement tient en deux phrases.", alt: "Trois pastilles : plan, photos, rappel." },
      { number: 4, target: "button", label: "Quel geste ?", why: "Un verbe précis, un seul bouton : il n'y a pas d'autre chemin.", alt: "Un numéro de téléphone en simple lien." },
    ]}
  />;
}

export function TrajetDeDecisionDiagram() {
  return <Steps
    title="La page répond dans l'ordre"
    description="Chaque section prépare la question qui arrive ensuite."
    ariaLabel="Le trajet demande si c'est pour moi, ce qui change, comment, si je peux croire et quoi faire."
    accent={EM}
    accentIndex={4}
    items={[
      { label: "C'est pour moi ?", detail: "Je me reconnais" },
      { label: "Qu'est-ce qui change ?", detail: "Je vois le résultat" },
      { label: "Comment ?", detail: "Je suis le chemin" },
      { label: "Je peux croire ?", detail: "Je trouve la preuve" },
      { label: "Je fais quoi ?", detail: "J'avance" },
    ]}
  />;
}




