"use client";

import { useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const METIERS = [
  { name: "Code", good: "Tests réussis", approval: "Tu fusionnes", icon: "code" },
  { name: "Contenu", good: "Compris sans son", approval: "Tu publies", icon: 3 },
  { name: "Pub", good: "Demandes utiles", approval: "Tu fixes le budget", icon: 2 },
  { name: "Prospection", good: "Réponse utile", approval: "Tu envoies", icon: 0 },
  { name: "Argent", good: "Factures rapprochées", approval: "Tu valides l’envoi", icon: 1 },
] as const;
const STEPS = ["Choisir", "Faire", "Vérifier", "Corriger", "Garder"] as const;

export function MemeBoucleAutreMetier() {
  const [active, setActive] = useState(0);
  const selected = METIERS[active];

  return <MethodeShell variant="sameLoop" label="Une boucle en cinq temps, réutilisée dans cinq métiers">
    <div className={styles.tradeChoices} role="group" aria-label="Choisir un métier">
      {METIERS.map((item, index) => <button
        aria-pressed={index === active}
        key={item.name}
        onClick={() => setActive(index)}
        type="button"
      >{item.name}</button>)}
    </div>
    <div className={styles.loopDiagram}>
      <ol className={styles.loopSteps} aria-label="Choisir, faire, vérifier, corriger, garder">
        {STEPS.map(step => <li key={step}>{step}</li>)}
      </ol>
      <div key={active} className={styles.circulating} aria-hidden="true">
        <span className={styles.sprite} data-icon={selected.icon}>{active === 0 && "</>"}</span>
      </div>
    </div>
    <div className={styles.loopRules} aria-live="polite" aria-atomic="true">
      <div><span>Bon si</span><strong>{selected.good}</strong></div>
      <div><span>Ton accord</span><strong>{selected.approval}</strong></div>
    </div>
  </MethodeShell>;
}
