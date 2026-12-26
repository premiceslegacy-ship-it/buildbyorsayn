import { Compare, FileCard, Fork, Steps, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function ChaineSkillsProduitDiagram() {
  return <Workflow
    title="Un fichier sur chaque flèche"
    description="Exemple : chaque skill remet un fichier nommé et versionné au skill suivant."
    legend="Si une flèche dit « contexte » ou « stratégie », remplace-la par un vrai fichier."
    ariaLabel="Une chaîne de cinq skills. La recherche remet RECHERCHE.md au cadrage. Le cadrage remet BRIEF.md en version 2 au design. Le design remet les écrans en version 1 à la construction. La construction remet un produit testé, que tu valides avant la mise en ligne."
    accent={EM}
    actors={["Tes skills", "Toi"]}
    accentIndex={2}
    steps={[
      { actor: 0, label: "Recherche" },
      { actor: 0, label: "Cadrage", transfer: "RECHERCHE.md" },
      { actor: 0, label: "Design", transfer: "BRIEF.md v2" },
      { actor: 0, label: "Construction", transfer: "écrans v1" },
      { actor: 1, label: "Mise en ligne", transfer: "produit testé", humanValidation: true },
    ]}
  />;
}



export function UneSourceOuCinqCopiesDiagram() {
  return <Compare
    title="Une source, pas cinq copies"
    description="Le même brief recopié dans cinq dossiers, ou gardé à un seul endroit que tous lisent."
    legend="Chaque ligne montre ce qui se passe le jour où une phrase du brief change."
    ariaLabel="Comparaison. Avec cinq copies du brief, une phrase change dans quatre copies seulement, chaque dossier croit avoir raison et les contradictions arrivent en silence. Avec une source et cinq liens, la phrase change à un seul endroit, chaque dossier lit la même version et n'ajoute que ses propres décisions."
    accent={EM}
    beforeTitle="Cinq copies du brief"
    afterTitle="Une source, cinq liens"
    rows={[
      { before: "Corrigé dans quatre copies", after: "Corrigé à un seul endroit" },
      { before: "Chaque dossier croit avoir raison", after: "Chaque dossier lit la même version" },
      { before: "Contradictions en silence", after: "Chacun ajoute ses seules décisions" },
    ]}
  />;
}



export const b4_s2_VISUALS = [
  { name: "ChaineSkillsProduit", kind: "schema", chapter: "b4-s2", component: ChaineSkillsProduitDiagram },
  { name: "UneSourceOuCinqCopies", kind: "schema", chapter: "b4-s2", component: UneSourceOuCinqCopiesDiagram },
] as const satisfies readonly HandcraftedVisual[];
