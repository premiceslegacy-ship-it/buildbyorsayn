import { Compare, Fork, Ladder, Steps } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function ZoomDeLaLigneDiagram() {
  return <Ladder
    title="Resserre jusqu'à la scène"
    description="Du marché au moment précis, chaque marche rend la journée de la personne plus visible."
    legend="Tant que tu ne vois pas la scène, tu as une direction, pas une ligne."
    ariaLabel="Quatre marches vont du vague au précis : le marché des commerces, le métier des restaurants de quartier, le moment du service, puis la scène des réservations perdues, mise en avant."
    accent={EM}
    accentIndex={3}
    lowLabel="Vague"
    highLabel="Précis"
    rungs={[
      { label: "Marché", detail: "Les commerces" },
      { label: "Métier", detail: "Restaurants de quartier" },
      { label: "Moment", detail: "Pendant le service" },
      { label: "Scène", detail: "Les réservations perdues" },
    ]}
  />;
}







export const b1_s2_VISUALS = [
  { name: "ZoomDeLaLigne", kind: "schema", chapter: "b1-s2", component: ZoomDeLaLigneDiagram },
] as const satisfies readonly HandcraftedVisual[];
