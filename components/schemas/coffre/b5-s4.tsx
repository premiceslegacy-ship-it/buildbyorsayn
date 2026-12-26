import { Sketch } from "../croquis/frame";
import { FileCard, Fork, Steps } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function DeuxPaniersDerreursDiagram() {
  return <Sketch image="paniers" description="Deux paniers d’erreurs. Une faute de frappe ? Ça peut sortir. Des données exposées ou un paiement en double ? On bloque." />;
}







export const b5_s4_VISUALS = [
  { name: "DeuxPaniersDerreurs", kind: "schema", chapter: "b5-s4", component: DeuxPaniersDerreursDiagram },
] as const satisfies readonly HandcraftedVisual[];
