"use client";

import { useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const MODELS = ["Gros", "Rapide", "Sans refus"] as const;

export function ModeleRemplacable() {
  const [active, setActive] = useState(0);

  return <MethodeShell variant="replaceable" label="Le dossier reste, le modèle se remplace">
    <div className={styles.replaceLayout}>
      <div className={styles.modelFolder}>
        <span className={styles.folderName}>Ton dossier</span>
        <div className={styles.folderContents}>
          <span>Skills</span><span>Sources</span><span>Données</span>
        </div>
      </div>
      <div className={styles.modelSlot}>
        <div className={styles.cartridge} key={active} data-model={active} aria-live="polite">
          <strong>{MODELS[active]}</strong>
          <span className={styles.cartridgeRole}>Modèle d’IA</span>
        </div>
        <div className={styles.modelChoices} role="group" aria-label="Changer de modèle">
          {MODELS.map((model, index) => <button
            aria-pressed={index === active}
            key={model}
            onClick={() => setActive(index)}
            type="button"
          >{model}</button>)}
        </div>
        <span className={styles.workContinues} aria-live="polite"><i aria-hidden="true" />Le travail continue</span>
      </div>
    </div>
  </MethodeShell>;
}
