import { Diagram, Edge, Label } from "../primitives";
import { FileCard, Steps } from "../kit";

const EM = "#22d96e";



export function ArborescencePiloteTerminalMockup() {
  return <Diagram
    id="dossiers-du-pilote"
    title="Les quatre dossiers"
    says="Des dossiers distincts montrent ce qui fait foi, ce qui est prêt et ce qui s'apprend."
    description="Les quatre dossiers du projet séparent les règles, les méthodes, les missions et les essais."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <path d="M288 65 v20 M90 85 h500" fill="none" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" />
      <Edge points={[[90, 85], [90, 111]]} />
      <Edge points={[[250, 85], [250, 111]]} step={1} />
      <Edge points={[[430, 85], [430, 111]]} step={2} />
      <Edge points={[[590, 85], [590, 111]]} step={3} />
      <g><path d="M38 115 h37 l7 8 h61 v42 h-105z" fill="var(--carte)" stroke="var(--t3)" /><path d="M49 138 h78 M49 147 h56" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" /><Label x={90} y={184} text="connaissance" kind="title" /></g>
      <g><path d="M198 115 h37 l7 8 h61 v42 h-105z" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" /><path d="M209 138 h78 M209 147 h56" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" /><Label x={250} y={184} text="procedures" kind="title" tone="accent" step={1} /></g>
      <g><path d="M378 115 h37 l7 8 h61 v42 h-105z" fill="var(--carte)" stroke="var(--t3)" /><path d="M389 138 h78 M389 147 h56" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" /><Label x={430} y={184} text="projets" kind="title" /></g>
      <g><path d="M538 115 h37 l7 8 h61 v42 h-105z" fill="var(--carte)" stroke="var(--t3)" /><path d="M549 138 h78 M549 147 h56" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" /><Label x={590} y={184} text="apprentissage" kind="title" /></g>
      <path d="M288 65 h18 l-9 13z" fill="var(--carte)" stroke="var(--t3)" />
      <Label x={297} y={48} text="ton dossier" kind="note" />
    </>}
    compact={<>
      <Edge points={[[48, 69], [48, 92]]} />
      <Edge points={[[48, 151], [48, 174]]} step={1} />
      <Edge points={[[48, 233], [48, 256]]} step={2} />
      <g><path d="M21 25 h25 l5 6 h29 v38 h-59z" fill="var(--carte)" stroke="var(--t3)" /><path d="M28 43 h39 M28 51 h30" stroke="var(--t2)" strokeWidth="1.2" strokeLinecap="round" /><Label x={100} y={48} text="connaissance" kind="title" anchor="start" /></g>
      <g><path d="M21 106 h25 l5 6 h29 v38 h-59z" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" /><path d="M28 124 h39 M28 132 h30" stroke="var(--t2)" strokeWidth="1.2" strokeLinecap="round" /><Label x={100} y={128} text="procedures" kind="title" tone="accent" anchor="start" step={1} /></g>
      <g><path d="M21 187 h25 l5 6 h29 v38 h-59z" fill="var(--carte)" stroke="var(--t3)" /><path d="M28 205 h39 M28 213 h30" stroke="var(--t2)" strokeWidth="1.2" strokeLinecap="round" /><Label x={100} y={210} text="projets" kind="title" anchor="start" step={2} /></g>
      <g><path d="M21 268 h25 l5 6 h29 v38 h-59z" fill="var(--carte)" stroke="var(--t3)" /><path d="M28 286 h39 M28 294 h30" stroke="var(--t2)" strokeWidth="1.2" strokeLinecap="round" /><Label x={100} y={298} text="apprentissage" kind="title" anchor="start" step={3} /></g>
    </>}
  />;
}



export function PassationEnSixCartesDiagram() {
  return <Steps
    title="Six lignes, quatre repères"
    description="Exemple de note courte, sans information client."
    legend="Les six informations évitent de reprendre au hasard."
    ariaLabel="Quatre repères regroupent six lignes : ce qui est fait, vérifié, touché, validé, encore flou et la suite. La prochaine étape est mise en avant."
    accent={EM}
    items={[
      { label: "Fait + vérifié", detail: "État terminé, résultat relu" },
      { label: "Touché + validé", detail: "Fichier noté, validé par toi" },
      { label: "Encore flou", detail: "Une source à vérifier" },
      { label: "Ensuite", detail: "Reprendre la vérification" },
    ]}
    accentIndex={3}
  />;
}
