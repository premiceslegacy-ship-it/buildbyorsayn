import { Cycle, FileCard, Fork, WebPage, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function FormulaireDeuxMetiersDiagram() {
  return <WebPage
    title="Un formulaire, deux métiers"
    description="Exemple : la demande de rendez‑vous d'un cabinet de kiné, vue par le visuel et par le backend."
    legend="Les deux métiers lisent le même contrat des rôles avant de travailler."
    ariaLabel="Une page de création de compte pour un cabinet de kiné. Le titre et l'ordre des champs relèvent du visuel. Les messages d'erreur aussi. Le choix du rôle suit le contrat commun : patient, accueil, praticien. Le bouton Créer mon compte déclenche le backend, qui vérifie les données et les droits."
    accent={EM}
    page={{
      url: "formulaire",
      nav: "Cabinet",
      eyebrow: "Créer un compte",
      heading: "Demande un rendez‑vous",
      subtitle: "Ton nom, ton e-mail, puis le rôle demandé.",
      button: "Créer mon compte",
      fields: [{ label: "Nom", value: "À renseigner" }, { label: "E-mail", value: "Ton adresse e-mail" }, { label: "Rôle", value: "Patient", kind: "select" }],
    }}
    annotations={[
      { number: 1, target: "heading", label: "Visuel : ordre et libellés", why: "Le titre et l'ordre des champs se règlent à l'écran : c'est le travail du visuel.", alt: "Un titre qui nomme le rôle choisi." },
      { number: 3, target: "image", label: "Contrat commun : trois rôles", why: "Patient, accueil, praticien : le choix suit le contrat que les deux métiers ont lu.", alt: "Un rôle par défaut selon le lien d'invitation." },
      { number: 4, target: "button", label: "Backend : vérifie données et droits", why: "Le bouton envoie, mais c'est le serveur qui vérifie qui a le droit de quoi.", alt: "Un e-mail de confirmation après la création." },
    ]}
  />;
}



export function ChoisirDirectSkillOuDelegationDiagram() {
  return <Fork
    title="Le plus petit mode suffisant"
    description="Trois questions choisissent le mode : expertise différente, risque qui change, sous-tâches séparables."
    legend="Plus d'agents veut dire plus de transmissions, pas un meilleur résultat."
    ariaLabel="Une tâche arrive. Trois chemins possibles. Direct, conseillé, quand la tâche est simple et sans risque nouveau. Skill, quand elle demande une méthode spécialisée. Délégation, quand le travail est ouvert et que les sous-tâches avancent sans se gêner."
    accent={EM}
    situation="Une tâche arrive dans le projet"
    outcomes={[
      { label: "Direct", condition: "Tâche simple, sans risque nouveau", recommended: true },
      { label: "Skill", condition: "Une méthode spécialisée suffit" },
      { label: "Délégation", condition: "Travail ouvert, sous-tâches séparées" },
    ]}
  />;
}



export const b6_s3_VISUALS = [
  { name: "FormulaireDeuxMetiers", kind: "maquette", chapter: "b6-s3", component: FormulaireDeuxMetiersDiagram },
  { name: "ChoisirDirectSkillOuDelegation", kind: "schema", chapter: "b6-s3", component: ChoisirDirectSkillOuDelegationDiagram },
] as const satisfies readonly HandcraftedVisual[];
