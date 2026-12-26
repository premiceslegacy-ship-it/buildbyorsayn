import { Cycle, FileCard, Steps, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function BoucleCommercialeVivanteDiagram() {
  return <Cycle
    title="Une demande fait tout le tour"
    description="Une seule demande traverse le commerce, puis la livraison laisse un apprentissage."
    legend="Chaque étape reçoit ce dont elle a besoin et laisse quelque chose à la suivante."
    ariaLabel="Une boucle en cinq étapes : la demande arrive, le dossier se prépare, une personne décide, le client répond, la livraison laisse un apprentissage qui sert à la demande suivante."
    accent={EM}
    entryIndex={0}
    centerLabel="Ce qu'on apprend sert à la suivante"
    steps={[
      { label: "Demande", detail: "Un déclencheur visible" },
      { label: "Dossier", detail: "Il se prépare" },
      { label: "Décision", detail: "Une personne tranche" },
      { label: "Réponse", detail: "Le client répond" },
      { label: "Livraison", detail: "Elle laisse un apprentissage" },
    ]}
  />;
}

export function ContexteQuiPasseDiagram() {
  return <FileCard
    title="Une fiche qui suit le dossier"
    description="Exemple : une seule fiche avance avec la demande, au lieu de dix copies dans des messages."
    legend="Ne garde que ce qui sert à la suite, sinon la fiche devient une boîte mail."
    ariaLabel="Une fiche dossier d'auto-école en quatre lignes : la demande de permis B arrivée par le site, les pièces reçues, l'offre validée par l'équipe et la prochaine action, rappeler jeudi."
    accent={EM}
    filename="fiche-dossier.md"
    lines={[
      { text: "# Fiche dossier", tone: "heading" },
      { text: "Demande : permis B, arrivée par le site" },
      { text: "Pièces : formulaire, pièce d'identité" },
      { text: "Décision : offre validée par l'équipe" },
      { text: "Prochaine action : rappeler jeudi" },
    ]}
    annotations={[
      { line: 2, label: "La demande telle qu'elle arrive" },
      { line: 3, label: "Ce qui est déjà reçu" },
      { line: 4, label: "Ce qui a été tranché" },
      { line: 5, label: "Ce que fait l'étape suivante" },
    ]}
  />;
}





export const b1_s3_VISUALS = [
  { name: "BoucleCommercialeVivante", kind: "schema", chapter: "b1-s3", component: BoucleCommercialeVivanteDiagram },
  { name: "ContexteQuiPasse", kind: "schema", chapter: "b1-s3", component: ContexteQuiPasseDiagram },
] as const satisfies readonly HandcraftedVisual[];
