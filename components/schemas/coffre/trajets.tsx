import { Diagram, Edge, Label } from "../primitives";
import type { HandcraftedVisual } from "./types";
import styles from "../schema.module.css";

const paper = styles.motifPaper;
const surface = styles.motifSurface;
const ink = styles.motifInk;
const soft = styles.motifSoftStroke;
const stroke = styles.motifStroke;
const accentStroke = styles.motifAccentStroke;
const accentFill = styles.motifAccent;

function Caption({ x, y, text, step, compact = false, accent = false }: {
  x: number;
  y: number;
  text: string;
  step: number;
  compact?: boolean;
  accent?: boolean;
}) {
  return <Label x={x} y={y} text={text} anchor={compact ? "start" : "middle"} kind="title" tone={accent ? "accent" : undefined} step={step} />;
}

function Link({ points, step = 0 }: { points: readonly (readonly [number, number])[]; step?: number }) {
  return <Edge points={points} step={step} />;
}

function MiniLines({ x, y, widths, color = soft }: { x: number; y: number; widths: readonly number[]; color?: string }) {
  return <g>{widths.map((width, index) => <path key={`${width}-${index}`} className={color} d={`M${x} ${y + index * 9} h${width}`} />)}</g>;
}

function Page({ x, y, w, h, accent = false, lines = [34, 24, 28] }: {
  x: number;
  y: number;
  w: number;
  h: number;
  accent?: boolean;
  lines?: readonly number[];
}) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="5" className={accent ? surface : paper} />
    <path className={accent ? accentStroke : soft} d={`M${x + 9} ${y + 13} h${Math.max(14, w - 20)}`} />
    <MiniLines x={x + 9} y={y + 24} widths={lines} color={soft} />
  </g>;
}

function Phone({ x, y, w = 54, h = 88, accent = false }: { x: number; y: number; w?: number; h?: number; accent?: boolean }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="9" className={accent ? surface : paper} />
    <path className={accent ? accentStroke : soft} d={`M${x + 17} ${y + 7} h${w - 34}`} />
    <MiniLines x={x + 8} y={y + 22} widths={[w - 18, w - 26, w - 20]} />
    <rect x={x + 8} y={y + h - 22} width={w - 16} height="11" rx="5" className={accent ? accentFill : surface} />
  </g>;
}

export function TrajetMotion() {
  return <Diagram
    id="trajet-motion"
    title="Du croquis au film"
    says="Une case devient une image fixe, puis un plan animé que tu vérifies sur téléphone."
    description="Le storyboard de cinq cases mène aux images arrêtées, à l'animation plan par plan, aux sons puis à la vidéo vérifiée sur un téléphone."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[128, 88], [176, 88]]} step={0} />
      <Link points={[[292, 88], [342, 88]]} step={1} />
      <Link points={[[458, 88], [508, 88]]} step={2} />
      <g>
        <rect x="16" y="38" width="112" height="88" rx="5" className={paper} />
        {[0, 1, 2, 3, 4].map((cell) => <g key={cell}>
          <rect x={24 + (cell % 3) * 34} y={48 + Math.floor(cell / 3) * 32} width="28" height="24" rx="2" className={cell === 3 ? surface : paper} />
          <path className={cell === 3 ? accentStroke : soft} d={`M${28 + (cell % 3) * 34} ${63 + Math.floor(cell / 3) * 32} h16`} />
        </g>)}
        <path className={soft} d="M22 133 h100" />
        <Caption x={72} y={166} text="Storyboard|cinq cases" step={0} />
      </g>
      <g>
        <rect x="178" y="50" width="108" height="64" rx="4" className={paper} />
        {[0, 1, 2].map((frame) => <g key={frame}>
          <rect x={186 + frame * 31} y="58" width="25" height="48" rx="2" className={frame === 1 ? surface : paper} />
          <path className={frame === 1 ? accentStroke : soft} d={`M${190 + frame * 31} 92 h16`} />
          <circle cx={190 + frame * 31} cy="54" r="1.7" className={ink} />
          <circle cx={202 + frame * 31} cy="54" r="1.7" className={ink} />
        </g>)}
        <Caption x={232} y={166} text="Images|arrêtées" step={1} />
      </g>
      <g>
        <path className={soft} d="M350 60 h98 M350 78 h72 M350 96 h88 M350 114 h50" />
        <rect x="354" y="55" width="20" height="10" rx="2" className={surface} />
        <rect x="382" y="73" width="34" height="10" rx="2" className={paper} />
        <rect x="424" y="91" width="22" height="10" rx="2" className={surface} />
        <path className={accentStroke} d="M352 128 h48" />
        <Caption x={404} y={166} text="Un plan|à la fois" step={2} />
      </g>
      <g>
        <Phone x={562} y={31} w={52} h={98} accent />
        <path className={soft} d="M625 48 q14 12 0 24 M625 54 q8 6 0 12" />
        <Caption x={588} y={166} text="Téléphone|final" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} step={0} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><rect x="16" y="18" width="64" height="52" rx="4" className={paper} />{[0, 1, 2, 3, 4].map((n) => <rect key={n} x={21 + (n % 3) * 18} y={24 + Math.floor(n / 3) * 22} width="14" height="16" rx="1" className={n === 3 ? surface : paper} />)}<Caption x={100} y={48} text="Storyboard|cinq cases" step={0} compact /></g>
      <g><rect x="18" y="104" width="60" height="38" rx="3" className={paper} />{[0, 1, 2].map((n) => <rect key={n} x={23 + n * 18} y="110" width="14" height="27" rx="1" className={n === 1 ? surface : paper} />)}<Caption x={100} y={128} text="Images arrêtées" step={1} compact /></g>
      <g><path className={soft} d="M20 188 h56 M20 199 h42 M20 210 h50 M20 221 h30" /><rect x="26" y="184" width="14" height="7" rx="2" className={surface} /><rect x="48" y="195" width="20" height="7" rx="2" className={paper} /><Caption x={100} y={210} text="Un plan à la fois" step={2} compact /></g>
      <g><Phone x={24} y={266} w={48} h={66} accent /><Caption x={100} y={298} text="Téléphone final" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetSite() {
  return <Diagram
    id="trajet-site"
    title="Terrain, puis page"
    says="Les mots entendus décident de la page, avant le code et la première vraie demande."
    description="Les phrases et photos du client deviennent une page ordonnée, un formulaire testé, puis une première demande reçue sur son adresse."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [177, 88]]} />
      <Link points={[[294, 88], [340, 88]]} step={1} />
      <Link points={[[457, 88], [504, 88]]} step={2} />
      <g>
        <path d="M23 45 h91 q9 0 9 9 v36 q0 9 -9 9 h-43 l-20 18 v-18 h-28 q-9 0 -9 -9 v-36 q0 -9 9 -9z" className={paper} />
        <MiniLines x={34} y={64} widths={[62, 46, 54]} />
        <rect x="22" y="117" width="44" height="25" rx="3" className={surface} />
        <path className={soft} d="M28 136 l11 -11 9 8 8 -6" />
        <Caption x={71} y={170} text="Phrases +|photos" step={0} />
      </g>
      <g>
        <rect x="182" y="37" width="104" height="102" rx="5" className={paper} />
        <path className={soft} d="M182 52 h104" />
        <circle cx="192" cy="45" r="2" className={ink} /><circle cx="201" cy="45" r="2" className={ink} />
        <path className={accentStroke} d="M195 67 h72 M195 78 h55" />
        <rect x="195" y="91" width="32" height="32" rx="3" className={surface} />
        <MiniLines x={237} y={97} widths={[34, 29, 26]} />
        <Caption x={234} y={170} text="Ordre de|la page" step={1} />
      </g>
      <g>
        <rect x="348" y="46" width="104" height="83" rx="5" className={paper} />
        <path className={soft} d="M348 61 h104" />
        <rect x="359" y="73" width="82" height="12" rx="2" className={surface} />
        <path className={soft} d="M359 95 h52 M359 103 h67" />
        <rect x="359" y="110" width="45" height="12" rx="5" className={accentFill} />
        <path d="M429 116 l10 4 -7 2 -3 8 z" className={ink} />
        <Caption x={400} y={170} text="Formulaire|testé" step={2} />
      </g>
      <g>
        <rect x="510" y="38" width="110" height="101" rx="6" className={surface} />
        <path className={soft} d="M510 53 h110 M522 68 h82 M522 78 h64" />
        <rect x="522" y="91" width="44" height="34" rx="3" className={paper} />
        <path className={accentStroke} d="M574 99 h33 M574 107 h25 M574 115 h29" />
        <circle cx="618" cy="126" r="12" className={accentFill} />
        <path d="M613 126 l4 4 7 -8" fill="none" stroke="var(--sur-em)" strokeWidth="1.7" />
        <Caption x={565} y={170} text="Première|demande" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><path d="M19 24 h56 q7 0 7 7 v21 q0 7 -7 7 h-25 l-13 10 v-10 h-18 q-7 0 -7 -7 v-21 q0 -7 7 -7z" className={paper} /><MiniLines x={27} y={36} widths={[34, 27]} /><Caption x={100} y={48} text="Phrases + photos" step={0} compact /></g>
      <g><rect x="18" y="103" width="60" height="42" rx="4" className={paper} /><path className={accentStroke} d="M25 117 h45 M25 125 h34" /><rect x="25" y="132" width="17" height="9" rx="2" className={surface} /><Caption x={100} y={128} text="Ordre de la page" step={1} compact /></g>
      <g><rect x="18" y="184" width="60" height="47" rx="4" className={paper} /><rect x="25" y="192" width="46" height="8" rx="2" className={surface} /><path className={soft} d="M25 207 h31 M25 215 h38" /><rect x="25" y="220" width="26" height="7" rx="3" className={accentFill} /><Caption x={100} y={210} text="Formulaire testé" step={2} compact /></g>
      <g><Phone x={24} y={266} w={48} h={66} accent /><circle cx="70" cy="316" r="8" className={accentFill} /><Caption x={100} y={298} text="Première demande" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetApplication() {
  return <Diagram
    id="trajet-application"
    title="Du service à l'outil"
    says="Tu sers cinq personnes à la main, puis tu gardes seulement le geste qui revient."
    description="Le service à la main révèle les gestes répétés. Le plus petit outil complet est testé par une personne qui revient la semaine suivante."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [177, 88]]} />
      <Link points={[[294, 88], [340, 88]]} step={1} />
      <Link points={[[457, 88], [504, 88]]} step={2} />
      <g>
        <rect x="20" y="42" width="104" height="76" rx="4" className={paper} />
        <path className={soft} d="M32 58 h70 M32 72 h57 M32 86 h64 M32 100 h44" />
        <circle cx="106" cy="103" r="13" className={surface} />
        <path className={soft} d="M101 103 h10 M106 98 v10" />
        <Caption x={72} y={164} text="Service à|la main" step={0} />
      </g>
      <g>
        <path className={soft} d="M192 70 a34 34 0 1 1 13 40 M204 48 l4 22 20 -7" />
        <path className={accentStroke} d="M214 111 a34 34 0 0 1 22 -55" />
        <circle cx="226" cy="88" r="14" className={paper} />
        <path className={soft} d="M219 85 h14 M219 91 h9" />
        <Caption x={234} y={164} text="Gestes qui|reviennent" step={1} />
      </g>
      <g>
        <Phone x={361} y={35} w={78} h={102} />
        <path className={accentStroke} d="M371 62 h58" />
        <rect x="371" y="76" width="58" height="19" rx="3" className={surface} />
        <MiniLines x={373} y={105} widths={[44, 37]} />
        <Caption x={400} y={164} text="Petit outil|complet" step={2} />
      </g>
      <g>
        <path className={soft} d="M526 111 q5 -48 44 -55 q38 -6 54 28" />
        <path className={accentStroke} d="M611 78 l13 7 -12 8" />
        <circle cx="549" cy="91" r="20" className={surface} />
        <circle cx="549" cy="85" r="6" className={paper} />
        <path className={soft} d="M538 101 q11 -13 22 0" />
        <Caption x={566} y={164} text="Retour la|semaine après" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><rect x="18" y="21" width="60" height="48" rx="3" className={paper} /><path className={soft} d="M25 33 h44 M25 42 h36 M25 51 h40" /><circle cx="66" cy="60" r="8" className={surface} /><Caption x={100} y={48} text="Service à la main" step={0} compact /></g>
      <g><path className={soft} d="M23 126 a25 25 0 1 1 12 20 M63 112 l3 15 13 -4" /><path className={accentStroke} d="M28 141 a25 25 0 0 1 30 -28" /><Caption x={100} y={128} text="Gestes qui reviennent" step={1} compact /></g>
      <g><Phone x={25} y={185} w={46} h={48} /><path className={accentStroke} d="M31 202 h34 M31 210 h28" /><Caption x={100} y={210} text="Petit outil complet" step={2} compact /></g>
      <g><circle cx="46" cy="292" r="23" className={surface} /><circle cx="46" cy="286" r="6" className={paper} /><path className={soft} d="M35 302 q11 -13 22 0 M70 278 q15 10 0 22" /><Caption x={100} y={298} text="Retour la semaine après" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetVideo() {
  return <Diagram
    id="trajet-video"
    title="Texte vers vidéo"
    says="Une question réelle passe par le texte, les images et le montage avant la publication."
    description="Une question entendue devient un texte court, une image par phrase, un montage, puis une vérification muette et sonore avant publication."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [176, 88]]} />
      <Link points={[[294, 88], [339, 88]]} step={1} />
      <Link points={[[457, 88], [503, 88]]} step={2} />
      <g>
        <path d="M23 45 h88 q9 0 9 9 v39 q0 9 -9 9 h-41 l-19 18 v-18 h-28 q-9 0 -9 -9 v-39 q0 -9 9 -9z" className={paper} />
        <path className={accentStroke} d="M35 68 h52" />
        <MiniLines x={35} y={82} widths={[60, 42]} />
        <Caption x={71} y={166} text="Question|réelle" step={0} />
      </g>
      <g>
        <rect x="181" y="47" width="109" height="75" rx="4" className={paper} />
        {[0, 1, 2].map((n) => <g key={n}><rect x={188 + n * 33} y="55" width="28" height="47" rx="2" className={n === 1 ? surface : paper} /><path className={n === 1 ? accentStroke : soft} d={`M${192 + n * 33} 91 h20`} /></g>)}
        <path className={soft} d="M188 112 h94" />
        <Caption x={235} y={166} text="Texte +|image" step={1} />
      </g>
      <g>
        <path className={soft} d="M350 54 h100 M350 72 h82 M350 90 h94 M350 108 h71" />
        <rect x="353" y="48" width="34" height="11" rx="2" className={surface} />
        <rect x="391" y="66" width="51" height="11" rx="2" className={paper} />
        <path className={accentStroke} d="M353 124 q11 -16 22 0 t22 0 t22 0 t22 0" />
        <Caption x={402} y={166} text="Montage|au rythme" step={2} />
      </g>
      <g>
        <rect x="513" y="38" width="109" height="99" rx="6" className={paper} />
        <rect x="522" y="48" width="91" height="64" rx="4" className={surface} />
        <path d="M558 65 l24 14 -24 14 z" className={accentFill} />
        <path className={soft} d="M523 122 h56" />
        <circle cx="595" cy="122" r="9" className={accentFill} />
        <path d="M595 116 v7 l4 2" fill="none" stroke="var(--sur-em)" strokeWidth="1.5" />
        <Caption x={568} y={166} text="Revoir|et publier" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><path d="M19 25 h58 q7 0 7 7 v24 q0 7 -7 7 h-25 l-13 9 v-9 h-20 q-7 0 -7 -7 v-24 q0 -7 7 -7z" className={paper} /><path className={accentStroke} d="M27 39 h42" /><MiniLines x={27} y={47} widths={[34, 26]} /><Caption x={100} y={48} text="Question réelle" step={0} compact /></g>
      <g><rect x="18" y="103" width="60" height="42" rx="3" className={paper} />{[0, 1, 2].map((n) => <rect key={n} x={23 + n * 17} y="109" width="14" height="27" rx="1" className={n === 1 ? surface : paper} />)}<Caption x={100} y={128} text="Texte + image" step={1} compact /></g>
      <g><path className={soft} d="M20 192 h56 M20 202 h44 M20 212 h49" /><rect x="24" y="185" width="20" height="9" rx="2" className={surface} /><rect x="49" y="195" width="25" height="9" rx="2" className={paper} /><path className={accentStroke} d="M22 224 q8 -10 16 0 t16 0 t16 0" /><Caption x={100} y={210} text="Montage au rythme" step={2} compact /></g>
      <g><Phone x={25} y={266} w={46} h={66} accent /><path d="M40 286 l16 9 -16 9 z" className={accentFill} /><Caption x={100} y={298} text="Revoir et publier" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetEcommerce() {
  return <Diagram
    id="trajet-ecommerce"
    title="Avis vers fiche"
    says="Les avis révèlent l'hésitation. La fiche y répond avant le bouton et les retours se surveillent."
    description="Les avis et messages font ressortir une hésitation. Elle remonte dans la fiche produit, avec les images, le prix et les retours, puis les mêmes visites sont comparées."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [176, 88]]} />
      <Link points={[[294, 88], [339, 88]]} step={1} />
      <Link points={[[457, 88], [503, 88]]} step={2} />
      <g>
        {[0, 1, 2].map((n) => <g key={n}>
          <path d={`M${25 + n * 7} ${49 + n * 28} h78 q8 0 8 8 v13 q0 8 -8 8 h-35 l-13 10 v-10 h-30 q-8 0 -8 -8 v-13 q0 -8 8 -8z`} className={n === 1 ? surface : paper} />
          <path className={n === 1 ? accentStroke : soft} d={`M${36 + n * 7} ${63 + n * 28} h48`} />
        </g>)}
        <Caption x={71} y={166} text="Avis et|messages" step={0} />
      </g>
      <g>
        <path d="M184 49 h98 v72 h-98z" className={paper} />
        <MiniLines x={195} y={65} widths={[66, 50, 72]} />
        <ellipse cx="229" cy="103" rx="33" ry="13" className={surface} />
        <path className={accentStroke} d="M197 103 q25 -17 64 0" />
        <Caption x={233} y={166} text="Hésitation|fréquente" step={1} />
      </g>
      <g>
        <rect x="348" y="35" width="109" height="106" rx="4" className={surface} />
        <rect x="357" y="44" width="91" height="48" rx="3" className={paper} />
        <path className={soft} d="M368 79 q14 -25 28 0 t28 0" />
        <path className={accentStroke} d="M358 102 h54" />
        <MiniLines x={358} y={114} widths={[48, 38]} />
        <rect x="416" y="107" width="32" height="10" rx="4" className={accentFill} />
        <Caption x={402} y={166} text="Fiche|produit" step={2} accent />
      </g>
      <g>
        <path className={soft} d="M518 126 H620" />
        <path className={soft} d="M521 66 q19 2 34 8 t31 4 t30 -8" />
        <path className={accentStroke} d="M521 93 q18 -4 35 0 t30 8 t30 0" />
        <circle cx="521" cy="126" r="3" className={ink} /><circle cx="620" cy="126" r="3" className={ink} />
        <Label x={526} y={53} text="visites" anchor="start" kind="note" />
        <Label x={526} y={110} text="retours" anchor="start" kind="note" tone="accent" />
        <Caption x={568} y={166} text="Visites +|retours" step={3} />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g>{[0, 1, 2].map((n) => <g key={n}><path d={`M22 ${25 + n * 12} h54 v10 h-28 l-8 7 v-7 h-18z`} className={n === 1 ? surface : paper} /></g>)}<Caption x={100} y={48} text="Avis et messages" step={0} compact /></g>
      <g><path d="M19 104 h58 v39 h-58z" className={paper} /><MiniLines x={25} y={116} widths={[44, 36]} /><ellipse cx="49" cy="135" rx="21" ry="6" className={surface} /><Caption x={100} y={128} text="Hésitation fréquente" step={1} compact /></g>
      <g><rect x="18" y="184" width="60" height="48" rx="3" className={surface} /><rect x="23" y="189" width="50" height="20" rx="2" className={paper} /><path className={accentStroke} d="M24 215 h31" /><rect x="55" y="218" width="17" height="7" rx="3" className={accentFill} /><Caption x={100} y={210} text="Fiche produit" step={2} compact accent /></g>
      <g><path className={soft} d="M20 314 h57 M22 281 q10 2 18 2 t18 -4 t17 0" /><path className={accentStroke} d="M22 300 q10 -3 18 0 t18 5 t17 0" /><Caption x={100} y={298} text="Visites + retours" step={3} compact /></g>
    </>}
  />;
}

export function TrajetPublicite() {
  return <Diagram
    id="trajet-publicite"
    title="Des raisons à l'angle"
    says="Quatre raisons deviennent deux angles distincts. La diffusion attend l'accord de la personne qui paie."
    description="Les mots des gens donnent quatre raisons d'écouter. Deux angles différents sont choisis, déclinés en publicités, puis gardés en pause jusqu'au oui du payeur."
    wideHeight={252}
    compactHeight={350}
    wide={<>
      <Link points={[[129, 90], [175, 90]]} />
      <Link points={[[293, 90], [338, 90]]} step={1} />
      <Link points={[[456, 90], [503, 90]]} step={2} />
      <g>
        <rect x="20" y="39" width="46" height="34" rx="6" className={paper} />
        <rect x="69" y="39" width="46" height="34" rx="6" className={paper} />
        <rect x="20" y="78" width="46" height="34" rx="6" className={paper} />
        <rect x="69" y="78" width="46" height="34" rx="6" className={paper} />
        <path className={soft} d="M28 52 h28 M28 59 h19 M77 52 h28 M77 59 h19 M28 91 h28 M28 98 h19 M77 91 h28 M77 98 h19" />
        <Caption x={72} y={177} text="Quatre|raisons" step={0} />
      </g>
      <g>
        <path className={soft} d="M183 91 h27 M210 91 q20 0 20 -25 h22 M210 91 q20 0 20 25 h22" />
        <path className={accentStroke} d="M210 91 q20 0 20 -25 h22" />
        <circle cx="183" cy="91" r="5" className={ink} />
        <circle cx="252" cy="66" r="5" className={accentFill} />
        <circle cx="252" cy="116" r="5" className={ink} />
        <Caption x={234} y={177} text="Deux angles|distincts" step={1} />
      </g>
      <g>
        <rect x="344" y="43" width="48" height="88" rx="4" className={surface} />
        <rect x="401" y="43" width="48" height="88" rx="4" className={paper} />
        <path className={accentStroke} d="M352 60 h32 M409 60 h32" />
        <circle cx="368" cy="81" r="10" className={paper} />
        <path className={soft} d="M355 106 h26 M412 80 l22 14 -22 14z" />
        <Caption x={397} y={177} text="Trois|variantes" step={2} />
      </g>
      <g>
        <rect x="514" y="50" width="106" height="76" rx="9" className={paper} />
        <path className={soft} d="M526 65 h34 M526 76 h18" />
        <rect x="577" y="63" width="30" height="18" rx="9" className={surface} />
        <circle cx="587" cy="72" r="7" className={accentFill} />
        <path className={accentStroke} d="M527 99 h78" />
        <Label x={567} y={116} text="en pause" kind="note" tone="accent" />
        <Caption x={567} y={177} text="En pause|jusqu'au oui" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><path d="M18 22 h57 q6 0 6 6 v11 q0 6 -6 6 h-24 l-8 7 v-7 h-25 q-6 0 -6 -6 v-11 q0 -6 6 -6z" className={paper} /><path d="M26 48 h52 q6 0 6 6 v11 q0 6 -6 6 h-21 l-8 7 v-7 h-23 q-6 0 -6 -6 v-11 q0 -6 6 -6z" className={surface} /><Caption x={100} y={48} text="Quatre raisons" step={0} compact /></g>
      <g><path className={soft} d="M22 126 h20 q15 0 15 -14 h20 M42 126 q15 0 15 14 h20" /><path className={accentStroke} d="M42 126 q15 0 15 -14 h20" /><Caption x={100} y={128} text="Deux angles distincts" step={1} compact /></g>
      <g><rect x="20" y="184" width="25" height="48" rx="3" className={surface} /><rect x="51" y="184" width="25" height="48" rx="3" className={paper} /><path className={accentStroke} d="M24 197 h17 M55 197 h17" /><circle cx="32" cy="210" r="5" className={paper} /><path className={soft} d="M57 208 l12 8 -12 8z" /><Caption x={100} y={210} text="Trois variantes" step={2} compact /></g>
      <g><rect x="19" y="270" width="60" height="38" rx="7" className={paper} /><rect x="47" y="279" width="22" height="13" rx="7" className={surface} /><circle cx="55" cy="285" r="5" className={accentFill} /><path className={accentStroke} d="M26 300 h45" /><Caption x={100} y={298} text="En pause jusqu'au oui" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetContenu() {
  return <Diagram
    id="trajet-contenu"
    title="Trois posts, une semaine"
    says="Les notes de la semaine deviennent trois formats, puis tu suis la conversation."
    description="Les événements, questions et erreurs d'une semaine deviennent une histoire, une explication et un avis. Tu publies, réponds, puis gardes le sujet qui lance une vraie conversation."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [176, 88]]} />
      <Link points={[[294, 88], [339, 88]]} step={1} />
      <Link points={[[457, 88], [503, 88]]} step={2} />
      <g>
        <path d="M24 38 h92 v93 h-92z" className={paper} />
        <path className={soft} d="M34 53 h60 M34 67 h48 M34 81 h68 M34 95 h39 M34 109 h57" />
        <path className={accentStroke} d="M34 123 h41" />
        <Caption x={70} y={166} text="Notes de|la semaine" step={0} />
      </g>
      <g>
        <path d="M180 63 h53 v62 h-53z" className={surface} />
        <path d="M238 45 h53 v80 h-53z" className={paper} />
        <path d="M296 63 h48 v62 h-48z" className={surface} />
        <path className={soft} d="M188 77 h35 M188 87 h29 M246 59 h36 M246 69 h30 M304 77 h30 M304 87 h24" />
        <circle cx="206" cy="107" r="8" className={paper} /><path className={accentStroke} d="M248 89 h32" />
        <Caption x={262} y={166} text="Histoire /|explication / avis" step={1} />
      </g>
      <g>
        <path d="M360 61 h72 v56 h-72z" className={paper} />
        <path className={soft} d="M370 74 h48 M370 83 h38 M370 92 h41" />
        <path d="M432 97 l24 13 -24 13z" className={accentFill} />
        <path className={soft} d="M357 132 q35 16 78 0" />
        <Caption x={402} y={166} text="Publier|et répondre" step={2} />
      </g>
      <g>
        <path d="M517 47 h57 q7 0 7 7 v25 q0 7 -7 7 h-25 l-11 9 v-9 h-21 q-7 0 -7 -7 v-25 q0 -7 7 -7z" className={surface} />
        <path d="M570 91 h44 q7 0 7 7 v20 q0 7 -7 7 h-18 l-9 8 v-8 h-17 q-7 0 -7 -7 v-20 q0 -7 7 -7z" className={paper} />
        <path className={soft} d="M528 62 h37 M581 104 h21" />
        <path className={accentStroke} d="M581 114 h22" />
        <Caption x={567} y={166} text="Sujet|suivant" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><path d="M20 20 h58 v50 h-58z" className={paper} /><path className={soft} d="M27 31 h42 M27 40 h34 M27 49 h45 M27 58 h27" /><Caption x={100} y={48} text="Notes de la semaine" step={0} compact /></g>
      <g><rect x="18" y="103" width="18" height="42" rx="2" className={surface} /><rect x="40" y="96" width="20" height="49" rx="2" className={paper} /><rect x="64" y="103" width="18" height="42" rx="2" className={surface} /><path className={accentStroke} d="M44 114 h12 M44 121 h12" /><Caption x={100} y={128} text="Histoire / explication / avis" step={1} compact /></g>
      <g><path d="M19 188 h48 v36 h-48z" className={paper} /><path className={soft} d="M25 198 h35 M25 206 h28" /><path d="M60 214 l16 9 -16 9z" className={accentFill} /><Caption x={100} y={210} text="Publier et répondre" step={2} compact /></g>
      <g><path d="M19 270 h43 q6 0 6 6 v16 q0 6 -6 6 h-20 l-8 7 v-7 h-15 q-6 0 -6 -6 v-16 q0 -6 6 -6z" className={surface} /><path d="M51 298 h29 q6 0 6 6 v10 q0 6 -6 6 h-12 l-7 6 v-6 h-10 q-6 0 -6 -6 v-10 q0 -6 6 -6z" className={paper} /><Caption x={100} y={298} text="Sujet suivant" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetProspection() {
  return <Diagram
    id="trajet-prospection"
    title="Du signe au suivi"
    says="Un événement vérifiable mène à un message personnel et à une prochaine action."
    description="Un événement observé avec son lien conduit à vingt personnes choisies, à des messages relus et envoyés à la main, puis à une réponse et sa prochaine action."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [176, 88]]} />
      <Link points={[[294, 88], [339, 88]]} step={1} />
      <Link points={[[457, 88], [503, 88]]} step={2} />
      <g>
        <rect x="21" y="42" width="104" height="81" rx="5" className={paper} />
        <circle cx="42" cy="62" r="10" className={surface} />
        <path className={accentStroke} d="M39 62 h6 M42 59 v6" />
        <MiniLines x={58} y={56} widths={[54, 41]} />
        <path className={soft} d="M32 91 h77" />
        <path d="M33 105 h67" className={accentStroke} />
        <circle cx="37" cy="105" r="3" className={accentFill} />
        <Caption x={73} y={166} text="Signe +|lien" step={0} />
      </g>
      <g>
        <rect x="181" y="38" width="106" height="92" rx="5" className={paper} />
        {[0, 1, 2, 3].map((row) => <g key={row}>
          <circle cx="193" cy={52 + row * 17} r="3" className={row === 1 ? accentFill : ink} />
          <path className={soft} d={`M202 ${52 + row * 17} h${row === 1 ? 61 : 48}`} />
        </g>)}
        <circle cx="267" cy="52" r="10" fill="none" stroke="var(--t2)" strokeWidth="1.5" />
        <path className={stroke} d="M274 60 l10 10" />
        <Label x={234} y={120} text="20 choisis" kind="note" tone="accent" />
        <Caption x={234} y={166} text="Vingt|personnes" step={1} />
      </g>
      <g>
        <path d="M346 48 h105 v38 h-105z" className={surface} />
        <path className={soft} d="M357 61 h73 M357 70 h62" />
        <path d="M374 91 h78 v35 h-78z" className={paper} />
        <path className={accentStroke} d="M384 104 h57 M384 113 h44" />
        <path d="M438 119 l14 7 -14 7z" className={accentFill} />
        <Caption x={400} y={166} text="Message|personnel" step={2} accent />
      </g>
      <g>
        <rect x="511" y="40" width="111" height="85" rx="5" className={paper} />
        <path className={soft} d="M525 58 h79 M525 70 h64 M525 91 h79" />
        <circle cx="529" cy="108" r="5" className={accentFill} />
        <path className={accentStroke} d="M542 108 h58" />
        <path d="M597 100 l10 8 -10 8" fill="none" stroke="var(--em)" strokeWidth="1.7" />
        <Caption x={566} y={166} text="Réponse +|suite" step={3} />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><rect x="18" y="19" width="60" height="51" rx="4" className={paper} /><circle cx="29" cy="31" r="5" className={surface} /><MiniLines x={39} y={30} widths={[29, 25]} /><path className={accentStroke} d="M26 51 h42" /><Caption x={100} y={48} text="Signe + lien" step={0} compact /></g>
      <g><rect x="18" y="102" width="60" height="48" rx="4" className={paper} />{[0, 1, 2].map((n) => <g key={n}><circle cx="27" cy={112 + n * 12} r="2.5" className={n === 1 ? accentFill : ink} /><path className={soft} d={`M34 ${112 + n * 12} h34`} /></g>)}<Caption x={100} y={128} text="Vingt personnes" step={1} compact /></g>
      <g><path d="M19 185 h61 v23 h-61z" className={surface} /><MiniLines x={26} y={194} widths={[43, 36]} /><path d="M27 212 h53 v20 h-53z" className={paper} /><path className={accentStroke} d="M33 219 h38" /><Caption x={100} y={210} text="Message personnel" step={2} compact accent /></g>
      <g><rect x="18" y="267" width="60" height="45" rx="4" className={paper} /><path className={soft} d="M25 277 h44 M25 286 h31" /><circle cx="28" cy="300" r="4" className={accentFill} /><path className={accentStroke} d="M37 300 h30" /><Caption x={100} y={298} text="Réponse + suite" step={3} compact /></g>
    </>}
  />;
}

export function TrajetMarque() {
  return <Diagram
    id="trajet-marque"
    title="Vécu vers marque"
    says="Une situation vécue nourrit trois directions, puis une pièce testée sans logo."
    description="Les mots d'une situation vécue mènent à des références, dont la moitié hors secteur, à trois directions distinctes et à une pièce montrée cinq secondes sans logo."
    wideHeight={236}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 88], [176, 88]]} />
      <Link points={[[294, 88], [339, 88]]} step={1} />
      <Link points={[[457, 88], [503, 88]]} step={2} />
      <g>
        <circle cx="45" cy="70" r="15" className={surface} />
        <circle cx="88" cy="70" r="15" className={paper} />
        <path className={soft} d="M33 97 q12 -18 24 0 M76 97 q12 -18 24 0" />
        <path className={accentStroke} d="M53 51 q15 -17 28 0" />
        <Label x={68} y={119} text="un dimanche|au vestiaire" kind="note" />
        <Caption x={70} y={166} text="Moment|vécu" step={0} />
      </g>
      <g>
        <rect x="182" y="48" width="25" height="41" rx="2" className={paper} transform="rotate(-8 194 68)" />
        <rect x="211" y="40" width="25" height="48" rx="2" className={paper} transform="rotate(5 223 64)" />
        <path className={soft} d="M241 37 v58" />
        <rect x="246" y="43" width="25" height="46" rx="2" className={paper} transform="rotate(-4 258 66)" />
        <rect x="275" y="49" width="25" height="40" rx="2" className={paper} transform="rotate(7 287 69)" />
        <path className={soft} d="M187 72 h16 M216 55 h16 M251 73 h16 M280 67 h16" />
        <Caption x={234} y={166} text="Références|hors secteur" step={1} />
      </g>
      <g>
        <path d="M351 117 q5 -45 38 -57 q-2 28 19 39 q-23 27 -57 18z" className={paper} />
        <circle cx="405" cy="73" r="23" className={surface} />
        <path className={soft} d="M405 50 v46 M382 73 h46" />
        <path d="M431 113 l16 -34 12 34z" className={paper} />
        <path className={accentStroke} d="M438 101 h14" />
        <Caption x={400} y={166} text="Trois|directions" step={2} />
      </g>
      <g>
        <rect x="510" y="39" width="111" height="98" rx="5" className={surface} />
        <path className={soft} d="M523 55 h84" />
        <circle cx="566" cy="88" r="22" fill="none" stroke="var(--t2)" strokeWidth="1.5" />
        <path d="M558 77 l18 11 -18 11z" className={accentFill} />
        <circle cx="594" cy="122" r="3" className={accentFill} />
        <circle cx="605" cy="122" r="3" className={ink} />
        <circle cx="616" cy="122" r="3" className={ink} />
        <Caption x={566} y={166} text="Test sans|logo" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><circle cx="35" cy="37" r="12" className={surface} /><circle cx="61" cy="37" r="12" className={paper} /><path className={soft} d="M24 58 q11 -15 22 0 M50 58 q11 -15 22 0" /><Caption x={100} y={48} text="Moment vécu" step={0} compact /></g>
      <g><rect x="17" y="107" width="25" height="36" rx="2" className={paper} transform="rotate(-8 29 125)" /><rect x="39" y="101" width="25" height="40" rx="2" className={surface} transform="rotate(7 51 121)" /><rect x="58" y="108" width="22" height="34" rx="2" className={paper} /><Caption x={100} y={128} text="Références hors secteur" step={1} compact /></g>
      <g><path d="M19 223 q2 -25 21 -34 q-1 17 10 22 q-12 15 -31 12z" className={paper} /><circle cx="56" cy="208" r="17" className={surface} /><path d="M66 230 l10 -24 9 24z" className={paper} /><Caption x={100} y={210} text="Trois directions" step={2} compact /></g>
      <g><rect x="18" y="267" width="60" height="50" rx="4" className={surface} /><path className={soft} d="M24 277 h48" /><circle cx="48" cy="296" r="12" fill="none" stroke="var(--t2)" strokeWidth="1.4" /><path d="M44 290 l10 6 -10 6z" className={accentFill} /><Caption x={100} y={298} text="Test sans logo" step={3} compact accent /></g>
    </>}
  />;
}

export function TrajetAutomatisation() {
  return <Diagram
    id="trajet-automatisation"
    title="Du geste au garde-fou"
    says="Tu observes le passage, testes les cas bizarres sur des copies et gardes un arrêt visible."
    description="Le passage manuel est observé cinq fois. Ses entrées et sorties deviennent un script testé sur des copies, avec un cas normal, un doublon, un formulaire incomplet et un bouton d'arrêt."
    wideHeight={252}
    compactHeight={350}
    wide={<>
      <Link points={[[132, 90], [176, 90]]} />
      <Link points={[[294, 90], [339, 90]]} step={1} />
      <Link points={[[457, 90], [503, 90]]} step={2} />
      <g>
        <rect x="16" y="50" width="112" height="76" rx="5" className={paper} />
        <path className={soft} d="M28 67 h19 M28 81 h19 M28 95 h19 M28 109 h19" />
        {[0, 1, 2, 3, 4].map((n) => <g key={n}><circle cx={61 + (n % 3) * 18} cy={68 + Math.floor(n / 3) * 25} r="6" className={n === 4 ? surface : paper} /><path className={n === 4 ? accentStroke : soft} d={`M${58 + (n % 3) * 18} ${68 + Math.floor(n / 3) * 25} l3 3 5 -6`} /></g>)}
        <Caption x={72} y={172} text="Geste vu|cinq fois" step={0} />
      </g>
      <g>
        <path className={soft} d="M184 61 h31 M184 97 h31 M248 61 h31 M248 97 h31" />
        <rect x="181" y="52" width="56" height="21" rx="3" className={paper} />
        <rect x="181" y="88" width="56" height="21" rx="3" className={surface} />
        <path d="M237 62 h15 M237 98 h15" className={accentStroke} />
        <path d="M250 57 l8 5 -8 5 M250 93 l8 5 -8 5" fill="none" stroke="var(--t2)" strokeWidth="1.5" />
        <Caption x={234} y={172} text="Entrée +|sortie" step={1} />
      </g>
      <g>
        <rect x="346" y="47" width="105" height="83" rx="4" className={paper} />
        <path className={accentStroke} d="M358 62 h48" />
        <MiniLines x={358} y={75} widths={[72, 52]} />
        <circle cx="360" cy="111" r="5" className={surface} /><circle cx="383" cy="111" r="5" className={paper} /><circle cx="406" cy="111" r="5" className={paper} />
        <path className={soft} d="M416 111 h24" />
        <Caption x={399} y={172} text="Cas bizarres|testés" step={2} />
      </g>
      <g>
        <path d="M519 63 h89 a8 8 0 0 1 0 16 h-89 a8 8 0 0 1 0 -16z" className={surface} />
        <circle cx="538" cy="71" r="10" className={accentFill} />
        <path className={soft} d="M522 98 h82" />
        <circle cx="528" cy="116" r="4" className={accentFill} />
        <path className={soft} d="M539 116 h63" />
        <Label x={563} y={133} text="arrêt visible" kind="note" tone="accent" />
        <Caption x={566} y={172} text="Arrêt|visible" step={3} accent />
      </g>
    </>}
    compact={<>
      <Link points={[[48, 68], [48, 94]]} />
      <Link points={[[48, 151], [48, 177]]} step={1} />
      <Link points={[[48, 234], [48, 260]]} step={2} />
      <g><rect x="18" y="19" width="60" height="52" rx="4" className={paper} />{[0, 1, 2, 3, 4].map((n) => <circle key={n} cx={29 + (n % 3) * 17} cy={33 + Math.floor(n / 3) * 22} r="5" className={n === 4 ? surface : paper} />)}<path className={accentStroke} d="M26 33 l3 3 5 -6 M60 55 l3 3 5 -6" /><Caption x={100} y={48} text="Geste vu cinq fois" step={0} compact /></g>
      <g><rect x="18" y="103" width="27" height="19" rx="3" className={paper} /><rect x="18" y="129" width="27" height="19" rx="3" className={surface} /><path className={soft} d="M46 112 h26 M46 138 h26" /><path d="M66 106 l9 6 -9 6 M66 132 l9 6 -9 6" fill="none" stroke="var(--t2)" strokeWidth="1.4" /><Caption x={100} y={128} text="Entrée + sortie" step={1} compact /></g>
      <g><rect x="18" y="184" width="60" height="48" rx="3" className={paper} /><path className={accentStroke} d="M25 196 h31" /><MiniLines x={25} y={204} widths={[43, 35]} /><circle cx="28" cy="224" r="3" className={surface} /><circle cx="40" cy="224" r="3" className={paper} /><circle cx="52" cy="224" r="3" className={paper} /><Caption x={100} y={210} text="Cas bizarres testés" step={2} compact /></g>
      <g><path d="M19 272 h59 a8 8 0 0 1 0 16 h-59 a8 8 0 0 1 0 -16z" className={surface} /><circle cx="36" cy="280" r="8" className={accentFill} /><path className={soft} d="M20 305 h57" /><Caption x={100} y={298} text="Arrêt visible" step={3} compact accent /></g>
    </>}
  />;
}

export const TRAJET_VISUALS = [
  { name: "TrajetMotion", kind: "schema", chapter: "b6-v1", component: TrajetMotion },
  { name: "TrajetSite", kind: "schema", chapter: "b6-v2", component: TrajetSite },
  { name: "TrajetApplication", kind: "schema", chapter: "b6-v3", component: TrajetApplication },
  { name: "TrajetVideo", kind: "schema", chapter: "b6-v4", component: TrajetVideo },
  { name: "TrajetEcommerce", kind: "schema", chapter: "b6-v5", component: TrajetEcommerce },
  { name: "TrajetPublicite", kind: "schema", chapter: "b6-v6", component: TrajetPublicite },
  { name: "TrajetContenu", kind: "schema", chapter: "b6-v7", component: TrajetContenu },
  { name: "TrajetProspection", kind: "schema", chapter: "b6-v8", component: TrajetProspection },
  { name: "TrajetMarque", kind: "schema", chapter: "b6-v9", component: TrajetMarque },
  { name: "TrajetAutomatisation", kind: "schema", chapter: "b6-v10", component: TrajetAutomatisation },
] as const satisfies readonly HandcraftedVisual[];
