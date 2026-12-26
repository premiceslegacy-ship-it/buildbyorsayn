import { Compare, Fork, Ladder, Steps } from "../kit";

const EM = "#22d96e";



export function ValiseClientBoiteMethodeDiagram() {
  return <Compare
    title="Les données restent, la méthode voyage"
    description="Le chef ne repart pas avec l'assiette du client : il garde la recette améliorée."
    legend="Tu gardes le jugement, tu ne réutilises pas les données privées."
    ariaLabel="La valise du client contient les contacts, les prix et les documents, qui restent chez lui. La boîte méthode contient les questions, les contrôles et les gestes qui ont marché."
    accent={EM}
    beforeTitle="Chez le client"
    afterTitle="Dans ta méthode"
    rows={[
      { before: "Contacts", after: "Questions utiles" },
      { before: "Prix", after: "Contrôles à faire" },
      { before: "Documents", after: "Gestes qui ont marché" },
    ]}
  />;
}

export function CinqTiroirsDuSavoirDiagram() {
  return <Ladder
    title="Cinq tiroirs pour ne rien mélanger"
    description="Chaque apprentissage va dans le fichier qui peut le garder, du plus personnel au plus durable."
    legend="Une réussite isolée reste une observation : une règle demande plusieurs cas."
    ariaLabel="Cinq destinations du plus local au plus réutilisable : USER.md pour une préférence personnelle, MEMORY.md pour un fait appris, AGENTS.md pour une règle de projet, un skill pour une méthode testée, un registre pour une décision datée. Le skill est mis en avant."
    accent={EM}
    rungs={[
      { label: "USER.md", detail: "Une préférence personnelle" },
      { label: "MEMORY.md", detail: "Un fait sur ton environnement" },
      { label: "AGENTS.md", detail: "Une règle de projet" },
      { label: "Skill", detail: "Une méthode testée" },
      { label: "Décisions", detail: "Un choix durable et daté" },
    ]}
    accentIndex={3}
    lowLabel="Local"
    highLabel="Réutilisable"
  />;
}


