import { Steps, ToolMap } from "../kit";

const EM = "#22d96e";







export function LireAgirRelireDiagram() {
  return <Steps
    title="Une action se ferme par une relecture"
    description="Une commande peut finir sans erreur alors que le service a refusé l'action."
    legend="Si tu ne sais pas si le message est parti, ne le renvoie pas tout de suite."
    ariaLabel="Quatre étapes : lire l'état avant, agir une seule fois, relire le service qui fait foi, puis décider. En cas de doute, on ne renvoie pas."
    accent={EM}
    items={[
      { label: "Lire", detail: "L'état avant l'action" },
      { label: "Agir", detail: "Une seule tentative" },
      { label: "Relire", detail: "Le service qui fait foi" },
      { label: "Décider", detail: "Pas de renvoi si doute" },
    ]}
    accentIndex={2}
  />;
}
