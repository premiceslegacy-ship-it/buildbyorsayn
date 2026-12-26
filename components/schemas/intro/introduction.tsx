import { Sketch } from "../croquis/frame";
import { Diagram, Edge, Label } from "../primitives";
import type { HandcraftedVisual } from "../coffre/types";

function ConsommerOuConstruireDiagram() {
  return <Sketch image="construire" description="Regarder une vidéo de plus ou construire une page que tu peux montrer à une cliente." />;
}

function CarteDuParcoursBUILDDiagram() {
  return <Diagram
    id="carte-parcours-build"
    title="Le parcours BUILD"
    says="Un trajet en neuf étapes, du jeu que tu comprends au travail que tu peux transmettre."
    description="Dans l'ordre : Comprendre le jeu, Trouver, Vendre, Cadrer, S'équiper, Construire, Distiller, Faire tourner, Déléguer."
    wideHeight={236}
    compactHeight={346}
    wide={<>
      <Edge points={[[102, 91], [153, 91]]} step={0} />
      <Edge points={[[271, 91], [322, 91]]} step={1} />
      <Edge points={[[441, 91], [492, 91]]} step={2} />
      <g data-schema-node="true" data-schema-step="0">
        <circle cx="60" cy="90" r="36" fill="var(--em)" />
        <circle cx="60" cy="90" r="24" fill="none" stroke="var(--sur-em)" strokeOpacity=".6" strokeWidth="1.2" />
        <circle cx="60" cy="90" r="5" fill="var(--sur-em)" />
        <path d="M60 66 v11 M84 90 H73 M60 114 v-11 M36 90 h11" fill="none" stroke="var(--sur-em)" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" />
        <Label x={60} y={147} text="Comprendre|le jeu" kind="title" tone="accent" step={0} />
      </g>
      <g data-schema-node="true" data-schema-step="1">
        <circle cx="176" cy="75" r="22" fill="none" stroke="var(--t2)" strokeWidth="1.5" />
        <path d="M191 91 l18 18 M165 75 h22 M176 64 v22" fill="none" stroke="var(--t2)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M222 63 h45 q7 0 7 7 v24 q0 7 -7 7 h-19 l-12 9 v-9 h-14 q-7 0 -7 -7 V70 q0 -7 7 -7z" fill="var(--carte)" stroke="var(--t2)" strokeWidth="1.3" />
        <path d="M230 76 h28 M230 84 h21" fill="none" stroke="var(--t3)" strokeWidth="1.3" strokeLinecap="round" />
        <Label x={213} y={147} text="Trouver →|Vendre" kind="title" step={1} />
      </g>
      <g data-schema-node="true" data-schema-step="2">
        <path d="M338 57 h84 v67 h-84z" fill="var(--carte)" stroke="var(--t3)" strokeWidth="1.3" />
        <path d="M350 71 h60 M350 82 h42 M350 98 h30 M350 108 h52" fill="none" stroke="var(--t2)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M386 82 h8 v16 h-8 M402 82 h8 v26 h-8" fill="none" stroke="var(--t2)" strokeWidth="1.7" strokeLinecap="round" />
        <Label x={380} y={147} text="Cadrer → S'équiper|→ Construire" kind="title" step={2} />
      </g>
      <g data-schema-node="true" data-schema-step="3">
        <path d="M514 107 q-5 -43 34 -52 q-2 28 20 34 q-13 25 -54 18z" fill="var(--carte)" stroke="var(--t3)" strokeWidth="1.3" />
        <path d="M548 106 q36 11 44 -22 q-9 -32 -37 -24" fill="none" stroke="var(--t2)" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M550 60 l8 1 -2 8" fill="none" stroke="var(--t2)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="550" cy="82" r="4" fill="var(--t2)" />
        <Label x={570} y={147} text="Distiller → Faire tourner|→ Déléguer" kind="title" step={3} />
      </g>
    </>}
    compact={<>
      <Edge points={[[48, 73], [48, 93]]} step={0} />
      <Edge points={[[48, 151], [48, 173]]} step={1} />
      <Edge points={[[48, 231], [48, 252]]} step={2} />
      <g data-schema-node="true" data-schema-step="0">
        <circle cx="48" cy="42" r="25" fill="var(--em)" />
        <circle cx="48" cy="42" r="16" fill="none" stroke="var(--sur-em)" strokeOpacity=".65" />
        <circle cx="48" cy="42" r="4" fill="var(--sur-em)" />
        <Label x={92} y={48} text="Comprendre le jeu" kind="title" tone="accent" anchor="start" step={0} />
      </g>
      <g data-schema-node="true" data-schema-step="1">
        <circle cx="33" cy="123" r="14" fill="none" stroke="var(--t2)" strokeWidth="1.3" />
        <path d="M43 133 l10 10 M27 123 h12 M33 117 v12" fill="none" stroke="var(--t2)" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M57 106 h25 q5 0 5 5 v16 q0 5 -5 5 h-11 l-8 6 v-6 h-6 q-5 0 -5 -5 v-16 q0 -5 5 -5z" fill="var(--carte)" stroke="var(--t2)" strokeWidth="1.2" />
        <Label x={100} y={128} text="Trouver → Vendre" kind="title" anchor="start" step={1} />
      </g>
      <g data-schema-node="true" data-schema-step="2">
        <path d="M20 192 h56 v39 h-56z" fill="var(--carte)" stroke="var(--t3)" strokeWidth="1.2" />
        <path d="M28 202 h40 M28 210 h26 M28 219 h34" fill="none" stroke="var(--t2)" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M58 210 h10 M62 216 h6" fill="none" stroke="var(--t2)" strokeWidth="1.5" strokeLinecap="round" />
        <Label x={100} y={210} text="Cadrer → S'équiper|→ Construire" kind="title" anchor="start" step={2} />
      </g>
      <g data-schema-node="true" data-schema-step="3">
        <path d="M20 299 q-4 -28 22 -36 q-1 18 15 21 q-10 18 -37 15z" fill="var(--carte)" stroke="var(--t3)" strokeWidth="1.2" />
        <path d="M44 300 q23 6 29 -15 q-6 -21 -24 -16" fill="none" stroke="var(--t2)" strokeWidth="1.5" strokeLinecap="round" />
        <Label x={100} y={298} text="Distiller → Faire tourner|→ Déléguer" kind="title" anchor="start" step={3} />
      </g>
    </>}
  />;
}

export const INTRO_VISUALS = [
  { name: "ConsommerOuConstruire", kind: "schema", chapter: "introduction", component: ConsommerOuConstruireDiagram },
  { name: "CarteDuParcoursBUILD", kind: "schema", chapter: "introduction", component: CarteDuParcoursBUILDDiagram },
] as const satisfies readonly HandcraftedVisual[];
