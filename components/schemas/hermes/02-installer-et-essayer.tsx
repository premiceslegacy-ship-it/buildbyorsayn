import { Diagram, Edge, Label } from "../primitives";

export function TerminalInstallationHermesMockup() {
  return <Diagram
    id="installation-hermes"
    title="Installer, choisir, vérifier"
    says="L'outil s'installe, son modèle se choisit, puis son état se vérifie."
    description="Quatre objets résument le premier jour : l'application, le choix du modèle, le diagnostic et l'état de fonctionnement."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Edge points={[[128, 88], [177, 88]]} />
      <Edge points={[[294, 88], [340, 88]]} step={1} />
      <Edge points={[[457, 88], [508, 88]]} step={2} />
      <g>
        <rect x="22" y="46" width="104" height="82" rx="8" fill="var(--carte)" stroke="var(--t3)" />
        <circle cx="74" cy="72" r="13" fill="var(--em)" />
        <path d="M66 74 l7 7 12 -17" fill="none" stroke="var(--sur-em)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M39 99 h70 M50 111 h48" fill="none" stroke="var(--t3)" strokeWidth="1.5" strokeLinecap="round" />
        <Label x={74} y={166} text="Application" kind="title" />
      </g>
      <g>
        <circle cx="212" cy="75" r="15" fill="var(--carte)" stroke="var(--t2)" />
        <circle cx="255" cy="75" r="15" fill="var(--carte)" stroke="var(--t2)" />
        <circle cx="234" cy="111" r="15" fill="var(--carte)" stroke="var(--t2)" />
        <path d="M220 86 l7 13 M247 86 l-7 13 M228 75 h11" fill="none" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="234" cy="111" r="5" fill="var(--em)" />
        <Label x={234} y={166} text="Choisir le modèle" kind="title" step={1} />
      </g>
      <g>
        <rect x="347" y="43" width="104" height="90" rx="5" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M361 61 h56 M361 75 h65 M361 89 h49 M361 103 h59" fill="none" stroke="var(--t3)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="434" cy="61" r="5" fill="var(--em)" />
        <circle cx="434" cy="75" r="5" fill="var(--t3)" />
        <circle cx="434" cy="89" r="5" fill="var(--t3)" />
        <Label x={399} y={166} text="Diagnostic" kind="title" step={2} />
      </g>
      <g>
        <rect x="515" y="48" width="107" height="79" rx="7" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.7" />
        <path d="M526 98 h14 l8 -22 11 33 9 -20 9 9 h31" fill="none" stroke="var(--em)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="605" cy="64" r="5" fill="var(--em)" />
        <Label x={568} y={166} text="État prêt" kind="title" tone="accent" step={3} />
      </g>
    </>}
    compact={<>
      <Edge points={[[48, 68], [48, 94]]} />
      <Edge points={[[48, 151], [48, 177]]} step={1} />
      <Edge points={[[48, 234], [48, 260]]} step={2} />
      <g>
        <rect x="19" y="22" width="58" height="47" rx="7" fill="var(--carte)" stroke="var(--t3)" />
        <circle cx="48" cy="38" r="9" fill="var(--em)" />
        <path d="M43 39 l4 4 7 -10 M29 54 h38" fill="none" stroke="var(--t2)" strokeWidth="1.3" strokeLinecap="round" />
        <Label x={100} y={48} text="Application" kind="title" anchor="start" />
      </g>
      <g>
        <circle cx="33" cy="113" r="9" fill="var(--carte)" stroke="var(--t2)" />
        <circle cx="63" cy="113" r="9" fill="var(--carte)" stroke="var(--t2)" />
        <circle cx="48" cy="137" r="9" fill="var(--carte)" stroke="var(--t2)" />
        <path d="M39 119 l5 9 M57 119 l-5 9 M42 113 h12" fill="none" stroke="var(--t2)" strokeWidth="1.2" />
        <circle cx="48" cy="137" r="3" fill="var(--em)" />
        <Label x={100} y={128} text="Choisir le modèle" kind="title" anchor="start" step={1} />
      </g>
      <g>
        <rect x="18" y="184" width="60" height="47" rx="4" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M25 195 h35 M25 204 h40 M25 213 h30" fill="none" stroke="var(--t3)" strokeWidth="1.3" />
        <circle cx="69" cy="195" r="3.5" fill="var(--em)" />
        <circle cx="69" cy="204" r="3.5" fill="var(--t3)" />
        <Label x={100} y={210} text="Diagnostic" kind="title" anchor="start" step={2} />
      </g>
      <g>
        <rect x="18" y="267" width="60" height="45" rx="7" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" />
        <path d="M24 296 h10 l6 -15 7 22 6 -14 6 7 h13" fill="none" stroke="var(--em)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <Label x={100} y={298} text="État prêt" kind="title" tone="accent" anchor="start" step={3} />
      </g>
    </>}
  />;
}


export function PremierEssaiTerminalMockup() {
  return <Diagram
    id="premier-essai-hermes"
    title="Trois messages, aucun envoi"
    says="Un essai avec de faux messages vérifie que l'agent voit ce qui manque sans agir."
    description="Trois cartes montrent un message complet, une adresse manquante et un cas bizarre. L'agent demande la précision dans une conversation, sans envoyer ni modifier quoi que ce soit."
    wideHeight={240}
    compactHeight={350}
    wide={<>
      <Edge points={[[190, 88], [235, 88]]} />
      <Edge points={[[416, 88], [465, 88]]} step={1} />
      <g>
        <rect x="16" y="37" width="166" height="35" rx="5" fill="var(--carte)" stroke="var(--t3)" />
        <rect x="24" y="82" width="166" height="35" rx="5" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.6" />
        <rect x="32" y="127" width="150" height="35" rx="5" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M30 50 h124 M38 95 h116 M46 140 h108" fill="none" stroke="var(--t2)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="169" cy="95" r="5" fill="var(--em)" />
        <Label x={100} y={192} text="Trois faux|messages" kind="title" step={0} />
      </g>
      <g>
        <rect x="240" y="40" width="172" height="118" rx="14" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M240 61 h172" stroke="var(--t3)" strokeWidth="1.2" />
        <circle cx="254" cy="51" r="3" fill="var(--t3)" /><circle cx="264" cy="51" r="3" fill="var(--t3)" />
        <path d="M253 75 h134 q7 0 7 7 v24 q0 7 -7 7 h-72 l-18 14 v-14 h-44 q-7 0 -7 -7 V82 q0 -7 7 -7z" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.4" />
        <path d="M265 89 h108 M265 99 h81" fill="none" stroke="var(--t2)" strokeWidth="1.4" strokeLinecap="round" />
        <Label x={326} y={192} text="L'adresse manque" kind="title" tone="accent" step={1} />
      </g>
      <g>
        <path d="M491 54 h115 q9 0 9 9 v66 q0 9 -9 9 h-115 q-9 0 -9 -9 v-66 q0 -9 9 -9z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M518 85 l22 22 M540 85 l-22 22" stroke="var(--t2)" strokeWidth="2" strokeLinecap="round" />
        <path d="M553 95 h48" stroke="var(--t3)" strokeWidth="1.4" strokeDasharray="3 5" />
        <circle cx="610" cy="95" r="10" fill="none" stroke="var(--em)" strokeWidth="1.5" />
        <path d="M605 95 h10" stroke="var(--em)" strokeWidth="1.5" strokeLinecap="round" />
        <Label x={550} y={192} text="Rien n'est|envoyé" kind="title" step={2} />
      </g>
    </>}
    compact={<>
      <Edge points={[[48, 68], [48, 94]]} />
      <Edge points={[[48, 151], [48, 177]]} step={1} />
      <g>
        <rect x="18" y="20" width="60" height="15" rx="3" fill="var(--carte)" stroke="var(--t3)" />
        <rect x="22" y="40" width="60" height="15" rx="3" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" />
        <rect x="26" y="60" width="52" height="15" rx="3" fill="var(--carte)" stroke="var(--t3)" />
        <Label x={100} y={48} text="Trois faux messages" kind="title" anchor="start" step={0} />
      </g>
      <g>
        <rect x="18" y="103" width="60" height="47" rx="8" fill="var(--carte)" stroke="var(--em)" strokeWidth="1.5" />
        <path d="M27 114 h42 v17 h-24 l-9 7 v-7 h-9z" fill="var(--carte)" stroke="var(--t2)" strokeWidth="1.2" />
        <path d="M32 121 h30 M32 126 h20" stroke="var(--t2)" strokeWidth="1.2" strokeLinecap="round" />
        <Label x={100} y={128} text="L'adresse manque" kind="title" tone="accent" anchor="start" step={1} />
      </g>
      <g>
        <path d="M24 191 h48 q7 0 7 7 v28 q0 7 -7 7 h-48 q-7 0 -7 -7 v-28 q0 -7 7 -7z" fill="var(--carte)" stroke="var(--t3)" />
        <path d="M32 201 l17 17 M49 201 l-17 17" stroke="var(--t2)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="65" cy="216" r="7" fill="none" stroke="var(--em)" strokeWidth="1.4" />
        <path d="M62 216 h6" stroke="var(--em)" strokeWidth="1.4" />
        <Label x={100} y={210} text="Rien n'est envoyé" kind="title" anchor="start" step={2} />
      </g>
    </>}
  />;
}
