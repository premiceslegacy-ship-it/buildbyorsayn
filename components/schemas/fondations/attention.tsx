import { Sketch } from "../croquis/frame";
import { NativeAds } from "../kit";

const EM = "#22d96e";

export function UneIdeeUnePersonneDiagram() {
  return <Sketch image="fleuriste" description="« Entrepreneurs ! » Personne ne se retourne. « Commandes de dernière minute ? » La fleuriste lève la tête." />;
}

export function TroisTempsAttentionDiagram() {
  return <Sketch image="attention" beats description="Découvrir un conseil, comprendre en regardant une démonstration, puis acheter. La fleuriste avance à son rythme." />;
}







export function PubsQuiNeFontPasPubDiagram() {
  const photo = "/schemas/sites/atelier-velo-reparation.jpg";
  return <NativeAds
    title="Trois formats familiers"
    description="Trois maquettes fictives montrent une note, une question-réponse et une discussion, sans faux témoignage."
    legend="L'étiquette « Sponsorisé » reste visible."
    ariaLabel="Trois maquettes publicitaires fictives : une note de téléphone, une réponse à une question et une discussion en messages. La discussion est mise en avant, et chaque format garde la mention Sponsorisé."
    accent={EM}
    accentIndex={2}
    formats={[
      { kind: "notes", name: "Note de téléphone", sponsor: "Sponsorisé", date: "Exemple", title: "Avant de choisir", items: [{ text: "Étapes visibles", struck: "Promesse floue" }, { text: "Prix expliqué", struck: "Frais surprises" }], image: photo, why: "Une note reprend un format déjà familier.", when: "Quand la personne compare deux habitudes." },
      { kind: "story", name: "Question et réponse", sponsor: "Sponsorisé", account: "Exemple", image: photo, question: "Qu'est-ce qui reste à faire ?", answer: ["Voici la prochaine étape.", "On la valide avant d'avancer."], why: "La réponse suit une vraie question, pas un slogan.", when: "Quand tu réponds souvent à la même question." },
      { kind: "dm", name: "Discussion", sponsor: "Sponsorisé", image: photo, from: "Exemple", messages: ["La prochaine étape, c'est quoi ?", "Je te montre les pièces avant la réparation."], why: "Deux messages gardent le rythme d'une conversation.", when: "Quand tu as un échange réel et son accord." },
    ]}
  />;
}


