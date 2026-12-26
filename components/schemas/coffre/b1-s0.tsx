import { Sketch } from "../croquis/frame";
import { Compare, FileCard } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function MemeDemandeDeuxFutursDiagram() {
  return <Sketch image="devis" description="Tout refaire ou repartir du devis : pour la même demande, celui qui garde ses corrections évite la page blanche." />;
}





export const b1_s0_VISUALS = [
  { name: "MemeDemandeDeuxFuturs", kind: "schema", chapter: "b1-s0", component: MemeDemandeDeuxFutursDiagram },
] as const satisfies readonly HandcraftedVisual[];
