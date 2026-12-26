import { Fork, Steps } from "../kit";
import { Diagram, Edge, Label } from "../primitives";

const EM = "#22d96e";

export function CalendrierTachePlanifieeMockup() {
  return <Diagram
    id="tache-veille-planifiee"
    title="Une veille planifiée"
    says="Une heure, un travail, une destination et une règle d'arrêt tiennent dans la tâche."
    description="Chaque lundi à sept heures, la tâche lit les sources avec le skill veille et prépare un rapport sur Telegram. Elle reste en lecture seule et ne publie rien."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Edge points={[[196, 88], [242, 88]]} />
      <Edge points={[[422, 88], [471, 88]]} step={1} />
      <g>
        <rect x="20" y="38" width="174" height="106" rx="8" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" />
        <path d="M20 61 h174" stroke="var(--t3)" strokeWidth="1.2" />
        <Label x={34} y={52} text="Tâche" kind="title" anchor="start" tone="accent" />
        <rect x="34" y="72" width="49" height="50" rx="5" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M34 84 h49 M45 69 v10 M72 69 v10" stroke="var(--t3)" strokeWidth="1.2" />
        <Label x={58} y={101} text="Lun|7 h" kind="title" />
        <path d="M96 78 h82 M96 92 h70 M96 106 h76 M96 120 h58" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" />
        <Label x={135} y={78} text="veille" kind="note" />
      </g>
      <g>
        <path d="M255 52 h149 q10 0 10 10 v47 q0 10 -10 10 h-75 l-20 15 v-15 h-54 q-10 0 -10 -10 V62 q0 -10 10 -10z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M271 72 h116 M271 84 h90 M271 96 h104" stroke="var(--t2)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="390" cy="105" r="5" fill="var(--t3)" />
        <Label x={330} y={166} text="Rapport|préparé" kind="title" step={1} />
      </g>
      <g>
        <rect x="482" y="46" width="142" height="84" rx="7" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M499 62 h106 M499 74 h74" stroke="var(--t3)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M500 91 h105" stroke="var(--t3)" strokeWidth="1.3" strokeDasharray="3 5" />
        <circle cx="509" cy="109" r="7" fill="none" stroke="var(--t2)" strokeWidth="1.4" />
        <path d="M506 109 h6" stroke="var(--t2)" strokeWidth="1.4" />
        <Label x={553} y={109} text="Lecture seule" kind="note" />
        <Label x={553} y={166} text="Rien ne|part seul" kind="title" step={2} />
      </g>
    </>}
    compact={<>
      <Edge points={[[48, 69], [48, 94]]} />
      <Edge points={[[48, 151], [48, 176]]} step={1} />
      <g>
        <rect x="17" y="19" width="62" height="50" rx="6" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.4" />
        <path d="M17 33 h62 M29 16 v9 M67 16 v9" stroke="var(--t3)" strokeWidth="1.2" />
        <Label x={48} y={49} text="Lun · 7 h" kind="title" tone="accent" />
        <Label x={100} y={48} text="Tâche + veille" kind="title" anchor="start" />
      </g>
      <g>
        <path d="M20 104 h54 q7 0 7 7 v27 q0 7 -7 7 h-27 l-13 9 v-9 h-14 q-7 0 -7 -7 v-27 q0 -7 7 -7z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M27 116 h38 M27 124 h30 M27 132 h34" stroke="var(--t2)" strokeWidth="1.2" strokeLinecap="round" />
        <Label x={100} y={128} text="Rapport préparé" kind="title" anchor="start" step={1} />
      </g>
      <g>
        <rect x="18" y="184" width="60" height="47" rx="5" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M25 195 h43 M25 204 h30" stroke="var(--t3)" strokeWidth="1.2" />
        <path d="M26 216 h42" stroke="var(--t3)" strokeWidth="1.2" strokeDasharray="3 5" />
        <circle cx="30" cy="223" r="4" fill="none" stroke="var(--t2)" strokeWidth="1.2" />
        <Label x={100} y={210} text="Rien ne part seul" kind="title" anchor="start" step={2} />
      </g>
    </>}
  />;
}



export function TerminalCronEtHistoriqueMockup() {
  return <Diagram
    id="historique-tache"
    title="Relire la tâche après un lancement"
    says="L'état, la dernière exécution et le rapport se relisent avant de laisser tourner seul."
    description="Une tâche active garde une trace de son dernier passage réussi et du rapport livré sur Telegram."
    wideHeight={220}
    compactHeight={350}
    wide={<>
      <Edge points={[[194, 87], [242, 87]]} />
      <Edge points={[[420, 87], [468, 87]]} step={1} />
      <g>
        <rect x="18" y="45" width="174" height="84" rx="7" fill="var(--carte)" stroke="var(--t3)" />
        <circle cx="39" cy="67" r="7" fill="var(--em)" />
        <path d="M55 64 h116 M31 90 h132 M31 107 h101" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" />
        <Label x={104} y={157} text="Tâche active" kind="title" />
      </g>
      <g>
        <path d="M256 55 h149 v66 h-149z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M256 74 h149 M256 94 h149" stroke="var(--t3)" strokeWidth="1.1" />
        <circle cx="272" cy="65" r="4" fill="var(--em)" />
        <circle cx="272" cy="84" r="4" fill="var(--t2)" />
        <circle cx="272" cy="104" r="4" fill="var(--t2)" />
        <path d="M284 65 h103 M284 84 h73 M284 104 h92" stroke="var(--t2)" strokeWidth="1.3" strokeLinecap="round" />
        <Label x={330} y={157} text="Dernier passage" kind="title" tone="accent" step={1} />
      </g>
      <g>
        <path d="M485 51 h128 q9 0 9 9 v54 q0 9 -9 9 h-57 l-15 12 v-12 h-56 q-9 0 -9 -9 V60 q0 -9 9 -9z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M498 68 h102 M498 82 h85 M498 96 h95" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" />
        <Label x={551} y={157} text="Rapport livré" kind="title" step={2} />
      </g>
    </>}
    compact={<>
      <Edge points={[[48, 69], [48, 94]]} />
      <Edge points={[[48, 151], [48, 176]]} step={1} />
      <g><rect x="18" y="20" width="60" height="49" rx="5" fill="var(--carte)" stroke="var(--t3)" /><circle cx="29" cy="32" r="4" fill="var(--em)" /><path d="M38 31 h31 M25 44 h44 M25 55 h35" stroke="var(--t3)" strokeWidth="1.2" /><Label x={100} y={48} text="Tâche active" kind="title" anchor="start" /></g>
      <g><path d="M18 104 h60 v47 h-60z" fill="var(--carte)" stroke="var(--t3)" /><path d="M18 119 h60 M18 135 h60" stroke="var(--t3)" strokeWidth="1" /><circle cx="28" cy="112" r="3" fill="var(--em)" /><circle cx="28" cy="127" r="3" fill="var(--t2)" /><circle cx="28" cy="143" r="3" fill="var(--t2)" /><path d="M36 112 h31 M36 127 h24 M36 143 h28" stroke="var(--t2)" strokeWidth="1.2" /><Label x={100} y={128} text="Dernier passage" kind="title" tone="accent" anchor="start" step={1} /></g>
      <g><path d="M23 188 h49 q7 0 7 7 v25 q0 7 -7 7 h-22 l-11 8 v-8 h-16 q-7 0 -7 -7 v-25 q0 -7 7 -7z" fill="var(--carte)" stroke="var(--t3)" /><path d="M29 200 h37 M29 208 h28 M29 216 h32" stroke="var(--t2)" strokeWidth="1.2" /><Label x={100} y={210} text="Rapport livré" kind="title" anchor="start" step={2} /></g>
    </>}
  />;
}

export function VeillePlanifieeAvecFreinDiagram() {
  return <Diagram
    id="veille-avec-frein"
    title="La veille avance, la publication attend"
    says="La tâche prépare le rapport. Une personne le relit avant toute publication."
    description="Le skill veille prépare des idées avec leurs sources, le rapport arrive sur Telegram, puis une personne décide quoi faire. La tâche ne publie pas à sa place."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Edge points={[[130, 88], [177, 88]]} />
      <Edge points={[[294, 88], [340, 88]]} step={1} />
      <Edge points={[[457, 88], [507, 88]]} step={2} />
      <g>
        <rect x="20" y="46" width="107" height="80" rx="5" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M33 61 h77 M33 74 h58 M33 87 h70 M33 100 h47" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="110" cy="110" r="6" fill="var(--t2)" />
        <Label x={74} y={166} text="Sources|du skill" kind="title" />
      </g>
      <g>
        <path d="M186 43 h99 v86 h-99z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M198 58 h74 M198 71 h63 M198 84 h70 M198 97 h54" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="204" cy="115" r="4" fill="var(--t2)" /><circle cx="217" cy="115" r="4" fill="var(--t2)" /><circle cx="230" cy="115" r="4" fill="var(--t2)" />
        <Label x={235} y={166} text="Rapport|préparé" kind="title" step={1} />
      </g>
      <g>
        <path d="M349 55 h103 q8 0 8 8 v40 q0 8 -8 8 h-48 l-13 11 v-11 h-42 q-8 0 -8 -8 V63 q0 -8 8 -8z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M362 70 h78 M362 82 h60 M362 94 h66" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" />
        <Label x={401} y={166} text="Telegram" kind="title" step={2} />
      </g>
      <g>
        <rect x="513" y="45" width="110" height="88" rx="7" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.6" />
        <path d="M527 63 h80 M527 76 h58" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="537" cy="106" r="11" fill="none" stroke="var(--em)" strokeWidth="1.5" />
        <path d="M532 106 h10" stroke="var(--em)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M558 105 h51" stroke="var(--t3)" strokeWidth="1.4" strokeDasharray="3 5" />
        <Label x={568} y={166} text="Toi, puis|publication" kind="title" tone="accent" step={3} />
      </g>
    </>}
    compact={<>
      <Edge points={[[48, 68], [48, 94]]} />
      <Edge points={[[48, 151], [48, 177]]} step={1} />
      <Edge points={[[48, 234], [48, 260]]} step={2} />
      <g><rect x="18" y="20" width="60" height="48" rx="4" fill="var(--carte)" stroke="var(--t3)" /><path d="M25 31 h44 M25 40 h35 M25 49 h41" stroke="var(--t3)" strokeWidth="1.2" /><Label x={100} y={48} text="Sources du skill" kind="title" anchor="start" /></g>
      <g><path d="M20 103 h56 v48 h-56z" fill="var(--carte)" stroke="var(--t3)" /><path d="M27 114 h42 M27 123 h34 M27 132 h38" stroke="var(--t3)" strokeWidth="1.2" /><circle cx="29" cy="142" r="3" fill="var(--t2)" /><circle cx="39" cy="142" r="3" fill="var(--t2)" /><circle cx="49" cy="142" r="3" fill="var(--t2)" /><Label x={100} y={128} text="Rapport préparé" kind="title" anchor="start" step={1} /></g>
      <g><path d="M22 188 h54 q7 0 7 7 v25 q0 7 -7 7 h-24 l-10 8 v-8 h-20 q-7 0 -7 -7 v-25 q0 -7 7 -7z" fill="var(--carte)" stroke="var(--t3)" /><path d="M29 200 h40 M29 208 h31 M29 216 h34" stroke="var(--t2)" strokeWidth="1.2" /><Label x={100} y={210} text="Telegram" kind="title" anchor="start" step={2} /></g>
      <g><rect x="18" y="267" width="60" height="45" rx="5" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" /><path d="M25 279 h44 M25 288 h34" stroke="var(--t3)" strokeWidth="1.2" /><circle cx="31" cy="300" r="6" fill="none" stroke="var(--em)" strokeWidth="1.3" /><path d="M28 300 h6 M43 300 h24" stroke="var(--t3)" strokeWidth="1.3" /><Label x={100} y={298} text="Toi, puis publication" kind="title" tone="accent" anchor="start" step={3} /></g>
    </>}
  />;
}


