import { Sketch } from "../croquis/frame";
import { Compare, Cycle, FileCard, Steps } from "../kit";

const EM = "#22d96e";



export function QuatreQuestionsDeVenteDiagram() {
  return <Steps
    title="Quatre questions sur le dernier épisode"
    description="Exemple : la dernière relance oubliée. Tu poses ces questions dans l'ordre, sans parler de ton offre."
    legend="Passe à la question suivante seulement quand la scène est racontée jusqu'au bout."
    ariaLabel="Quatre questions explorent la dernière relance oubliée : que s'est-il passé, comment as-tu géré, qu'est-ce que ça t'a demandé, et que faudrait-il changer pour agir. La première est mise en avant."
    accent={EM}
    accentIndex={0}
    items={[
      { label: "Dernière fois", detail: "Que s'est‑il passé ?" },
      { label: "Aujourd'hui", detail: "Comment as‑tu géré ?" },
      { label: "Coût réel", detail: "Ça t'a demandé quoi ?" },
      { label: "Pour changer", detail: "Que faudrait‑il changer ?" },
    ]}
  />;
}





export function ObjectionQuestionCacheeDiagram() {
  return <Sketch image="objection" description="« C’est trop cher ! » Est-ce une question de budget, de comparaison, de délai ou de valeur ? Demande-lui ce qui la fait hésiter." />;
}
