import { Sketch, ToggleSketch } from "./frame";

export { CroquisConcurrent, CroquisTemps } from "./frame";

export function CroquisRole() {
  return <Sketch image="role" beats description="Lundi, le manteau traîne par terre. Mardi, tu retrousses les manches. Un jour, tu serres la main de ton client et le manteau te va." />;
}

export function CroquisPorte() {
  return <ToggleSketch
    portrait
    image="porte"
    alternate="porte-ouverte"
    description="Tu pousses de toutes tes forces la porte « Pas pour moi ». Quand tu tires, la boulangère t’accueille."
    action="Tire la porte"
    undo="Referme la porte"
  />;
}

export function CroquisVision() {
  return <Sketch image="vision" portrait description="Le sommet est loin. Lundi, tu fais un premier pas sur le sentier." />;
}

export function CroquisTribune() {
  return <ToggleSketch
    image="tribune"
    alternate="tribune-calme"
    description="La tribune crie. À la table, tes clients te parlent. Quand tu choisis de les écouter, la tribune se tait."
    action="Écoute tes clients"
    undo="Réécoute la tribune"
  />;
}

export function CroquisMasse() {
  return <Sketch image="masse" description="Premier jet : tout le monde s’arrête à la ligne. Pour la suite, tu es presque seul à reprendre ta copie." />;
}

export function CroquisDeuxCentsTests() {
  return <ToggleSketch
    portrait
    image="essais"
    alternate="essais-rayes"
    description="Deux cents cases, quelques essais rayés ou cochés. Tu peux barrer l’essai n° 14 et passer au suivant."
    action="Barre le n° 14"
    undo="Efface la rature"
    note="C’est une image, pas une promesse."
  />;
}
