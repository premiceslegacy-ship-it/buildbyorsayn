import { Steps, ToolMap } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function CarteDesOutilsParRoleDiagram() {
  return <ToolMap
    title="Les outils suivent les rôles"
    description="Six rôles se rangent en quatre groupes, avec un outil principal pour chacun."
    legend="L'équipe d'agents attend qu'une méthode soit prête."
    ariaLabel="Quatre groupes d'outils : chercher et réfléchir avec NotebookLM, Claude ou ChatGPT ; dessiner et construire avec Figma, Cursor ou Claude Code ; versionner et livrer avec GitHub et Vercel ; coordonner avec Hermes Agent."
    accent={EM}
    accentGroup={3}
    groups={[
      { role: "Chercher + penser", tools: [{ name: "NotebookLM", description: "Interroge tes sources" }, { name: "Claude", description: "Clarifie la tâche" }, { name: "ChatGPT", description: "Compare une sortie" }] },
      { role: "Dessiner + construire", tools: [{ name: "Figma", description: "Pose un écran" }, { name: "Cursor", description: "Montre le code" }, { name: "Claude Code", description: "Travaille sur le projet" }] },
      { role: "Versionner + livrer", tools: [{ name: "GitHub", description: "Garde les versions" }, { name: "Vercel", description: "Met le site en ligne" }] },
      { role: "Coordonner", tools: [{ name: "Hermes Agent", description: "Fait travailler une équipe" }] },
    ]}
  />;
}





export function OutilsQuiAttendentDiagram() {
  return <Steps
    title="Un outil entre sur besoin"
    description="Exemple : Stripe reste sur l'étagère jusqu'au jour où un client doit vraiment payer en ligne."
    legend="Tant qu'il attend, l'outil ne te coûte ni réglage ni suivi."
    ariaLabel="Le chemin d'un outil vers le projet, avec Stripe en exemple : il attend sur l'étagère, un besoin réel apparaît, un paiement d'essai le teste, puis il entre avec un rôle et des droits écrits. Le besoin réel est mis en avant."
    accent={EM}
    accentIndex={1}
    items={[
      { label: "Sur l'étagère", detail: "Hors du projet", tools: ["Stripe"] },
      { label: "Besoin réel", detail: "Un client doit payer" },
      { label: "Test", detail: "Un paiement d'essai" },
      { label: "Il entre", detail: "Rôle et droits écrits", tools: ["Stripe"] },
    ]}
  />;
}

export const b2_s2_VISUALS = [
  { name: "CarteDesOutilsParRole", kind: "schema", chapter: "b2-s2", component: CarteDesOutilsParRoleDiagram },
  { name: "OutilsQuiAttendent", kind: "schema", chapter: "b2-s2", component: OutilsQuiAttendentDiagram },
] as const satisfies readonly HandcraftedVisual[];
