"use client";

import { useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const ROLES = [
  { name: "Client", gives: "« Je lance un parfum. »" },
  { name: "Écriture", gives: "L’eau révèle le flacon." },
  { name: "Plans", gives: "Trois plans dessinés" },
  { name: "Animation", gives: "Le flacon surgit" },
  { name: "Son", gives: "Le bruit de l’eau" },
  { name: "Vérification", gives: "C’est bon" },
] as const;

const WAVE = [14, 24, 35, 18, 40, 28, 15, 34, 22, 39, 19, 30, 16, 25, 36, 20];

export function OrganigrammeDuResultat() {
  const [active, setActive] = useState(0);
  const [approved, setApproved] = useState(true);
  const role = ROLES[active];

  return <MethodeShell variant="organigram" label="Une vidéo de lancement passe de métier en métier">
    <div className={styles.orgWorkshop}>
      <div className={styles.orgPiece} data-index={active} aria-live="polite" aria-atomic="true">
        <div className={styles.orgObject} key={active}>
          {active === 3
            ? <div className={styles.rush} />
            : <span className={styles.sprite} data-icon={active} />}
          {active === 4 && <b className={styles.wave}>{WAVE.map((height, index) => <i key={index} style={{ height }} />)}</b>}
        </div>
        <strong key={role.name}>{active === 5 && !approved ? "Refais" : role.gives}</strong>
        {active === 5
          ? <button type="button" className={styles.next} onClick={() => {
              if (!approved) setActive(3);
              setApproved(!approved);
            }}>{approved ? "Demander une reprise" : "Refaire le plan"}</button>
          : <button type="button" className={styles.next} onClick={() => setActive(active + 1)}>
              Passer à {["l’écriture", "la mise en plans", "l’animation", "la prise de son", "la vérification"][active]}
            </button>}
      </div>
      <div className={styles.orgRoles} role="group" aria-label="Les six métiers de la vidéo">
        {ROLES.map((item, index) => <button
          className={styles.orgRole}
          key={item.name}
          type="button"
          aria-label={item.name}
          aria-pressed={index === active}
          onClick={() => setActive(index)}
        >
          <span className={styles.sprite} data-icon={index} aria-hidden="true" />
          {item.name}
        </button>)}
      </div>
    </div>
  </MethodeShell>;
}
