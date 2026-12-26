import { Compare, Steps, Workflow } from "../kit";
import { Diagram, Label } from "../primitives";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function PromptOuSkillDiagram() {
  return <Compare
    title="Un rôle ou une méthode"
    description="La même demande, une fois avec un rôle vague, une fois avec un skill qui écrit les choix."
    legend="Lis ligne par ligne : à gauche l'IA devine, à droite le skill a déjà tranché."
    ariaLabel="Comparaison entre un prompt « Sois un expert » et un skill. Le prompt donne un rôle, laisse deviner les sources, improvise les choix, vise un résultat flou et ne vérifie rien. Le skill dit quand il s'active, nomme les sources, écrit les décisions et les interdits, décrit le résultat attendu et ajoute des contrôles."
    accent={EM}
    beforeTitle="Prompt « Sois un expert »"
    afterTitle="Skill écrit"
    rows={[
      { before: "Un rôle à jouer", after: "Quand il s'active" },
      { before: "Sources devinées", after: "Sources à lire nommées" },
      { before: "Choix improvisés", after: "Décisions et interdits écrits" },
      { before: "Résultat flou", after: "Résultat attendu décrit" },
      { before: "Aucune vérification", after: "Contrôles avant de rendre" },
    ]}
  />;
}


export function SkillMdReelAnnoteMockup() {
  return <Diagram
    id="skill-md-sur-papier"
    title="Un skill dans son fichier"
    says="Le nom, le moment de l'ouvrir et la méthode restent dans un fichier texte."
    description="Une feuille SKILL.md montre un nom de méthode, une phrase qui dit quand l'ouvrir, les étapes à suivre, les interdits et la vérification avant de rendre."
    wideHeight={236}
    compactHeight={300}
    wide={<>
      <path d="M92 27 h270 l24 24 v157 h-294z" fill="var(--carte)" stroke="var(--t3)" strokeWidth="1.3" />
      <path d="M362 27 v24 h24" fill="none" stroke="var(--t3)" strokeWidth="1.3" />
      <Label x={116} y={54} text="SKILL.md" kind="title" anchor="start" />
      <path d="M116 69 h213" stroke="var(--t3)" strokeWidth="1.2" />
      <Label x={116} y={88} text="name: devis" kind="text" anchor="start" />
      <Label x={116} y={108} text="description: quand demander un prix" kind="text" tone="accent" anchor="start" />
      <path d="M116 124 h215" stroke="var(--t3)" strokeWidth="1.1" />
      <Label x={116} y={145} text="À demander avant" kind="title" anchor="start" />
      <Label x={116} y={165} text="Étapes, choix, interdits" kind="text" anchor="start" />
      <Label x={116} y={184} text="Vérifier avant de rendre" kind="text" anchor="start" />
      <path d="M390 92 h74" stroke="var(--t3)" strokeWidth="1.2" />
      <circle cx="390" cy="92" r="3" fill="var(--em)" />
      <Label x={479} y={96} text="Quand l'ouvrir" kind="note" anchor="start" tone="accent" />
      <path d="M339 162 h125" stroke="var(--t3)" strokeWidth="1.2" />
      <Label x={479} y={166} text="La méthode écrite" kind="note" anchor="start" />
    </>}
    compact={<>
      <path d="M35 17 h202 l18 18 v223 h-220z" fill="var(--carte)" stroke="var(--t3)" strokeWidth="1.2" />
      <path d="M237 17 v18 h18" fill="none" stroke="var(--t3)" strokeWidth="1.2" />
      <Label x={53} y={47} text="SKILL.md" kind="title" anchor="start" />
      <path d="M53 62 h162" stroke="var(--t3)" strokeWidth="1.1" />
      <Label x={53} y={83} text="name: devis" kind="text" anchor="start" />
      <Label x={53} y={105} text="description: quand demander un prix" kind="text" tone="accent" anchor="start" />
      <path d="M53 123 h162" stroke="var(--t3)" strokeWidth="1.1" />
      <Label x={53} y={147} text="À demander avant" kind="title" anchor="start" />
      <Label x={53} y={170} text="Étapes et choix" kind="text" anchor="start" />
      <Label x={53} y={191} text="Interdits" kind="text" anchor="start" />
      <Label x={53} y={212} text="Vérifier avant de rendre" kind="text" anchor="start" />
      <Label x={53} y={236} text="Quand l'ouvrir → méthode" kind="note" tone="accent" anchor="start" />
    </>}
  />;
}





export const b4_s1_VISUALS = [
  { name: "PromptOuSkill", kind: "schema", chapter: "b4-s1", component: PromptOuSkillDiagram },
  { name: "SkillMdReelAnnote", kind: "maquette", chapter: "b4-s1", component: SkillMdReelAnnoteMockup },
] as const satisfies readonly HandcraftedVisual[];
