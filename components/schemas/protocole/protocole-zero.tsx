import { Sketch } from "../croquis/frame";
import { FileCard, Ladder } from "../kit";
import type { HandcraftedVisual } from "../coffre/types";

const EM = "#22d96e";

function TacheSousLaLoupeDiagram() {
  return <Sketch image="loupe" beats description="Pour qui ? Une plombière. Quand ? Pour les fuites du soir. Quel résultat ? Une page pour la joindre en urgence." />;
}

function SourceVersFicheDiagram() {
  return <FileCard
    title="La matière devient une fiche"
    description="Exemple : six questions suffisent pour tenir une tâche sur une seule page."
    legend="Ta fiche reste provisoire : le premier cas réel va la corriger."
    ariaLabel="Une fiche d'une page pour la page d'offre d'un plombier d'urgence. Elle répond au résultat, pour qui, la situation, les étapes, les pièges et la preuve. Les lignes résultat, pièges et preuve sont annotées."
    accent={EM}
    filename="fiche-page-offre.md"
    tool="NotebookLM"
    lines={[
      { text: "# Page d'offre d'un plombier", tone: "heading" },
      { text: "Résultat : le client appelle" },
      { text: "Pour qui : un plombier d'urgence", tone: "muted" },
      { text: "Situation : une fuite, le soir", tone: "muted" },
      { text: "Étapes : scène, preuves, appel", tone: "muted" },
      { text: "Pièges : un délai intenable" },
      { text: "Preuve : un vrai appel reçu" },
    ]}
    annotations={[
      { line: 2, label: "Ce que la page doit obtenir" },
      { line: 6, label: "L'erreur qui coûterait cher" },
      { line: 7, label: "Ce que tu iras vérifier" },
    ]}
  />;
}

function PremierClientAvantSystemeDiagram() {
  return <Sketch image="client" description="D’abord, montre ta première version au plombier et écoute ce qu’il en dit. Ensuite, organise le travail." />;
}

function EscalierDuCapitalDiagram() {
  return <Ladder
    title="Chaque projet ajoute une marche"
    description="Le premier projet te donne une fiche. Les suivants la corrigent et la complètent."
    legend="Tu ne repars plus de zéro : le projet suivant commence sur la marche d'avant."
    ariaLabel="Une échelle de trois marches. Premier projet : une fiche. Deuxième projet : une étape corrigée. Troisième projet, mis en avant : un exemple et un test."
    accent={EM}
    accentIndex={2}
    lowLabel="Départ"
    highLabel="Ce qui reste"
    rungs={[
      { label: "Premier projet", detail: "Une fiche" },
      { label: "Deuxième projet", detail: "Une étape corrigée" },
      { label: "Troisième projet", detail: "Un exemple et un test" },
    ]}
  />;
}

export const PROTOCOLE_ZERO_VISUALS = [
  { name: "TacheSousLaLoupe", kind: "schema", chapter: "protocole-zero", component: TacheSousLaLoupeDiagram },
  { name: "SourceVersFiche", kind: "schema", chapter: "protocole-zero", component: SourceVersFicheDiagram },
  { name: "PremierClientAvantSysteme", kind: "schema", chapter: "protocole-zero", component: PremierClientAvantSystemeDiagram },
  { name: "EscalierDuCapital", kind: "schema", chapter: "protocole-zero", component: EscalierDuCapitalDiagram },
] as const satisfies readonly HandcraftedVisual[];
