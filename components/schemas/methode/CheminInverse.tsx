"use client";

import { useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const STAGES = [
  { name: "Résultat", kind: "film", object: "Lancement du parfum" },
  { name: "Métiers", kind: "roles", object: "Les trois pistes" },
  { name: "Sources", kind: "sources", object: "Les références" },
  { name: "Skills", kind: "skill", object: "La recette" },
  { name: "Boucle", kind: "loop", object: "Le montage" },
] as const;

const WAVE = [12, 21, 15, 29, 18, 35, 22, 14, 30, 18, 25, 12, 20, 32, 16, 24];

export function CheminInverse() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stage = STAGES[active];

  return <MethodeShell variant="reverse" label="Chemin inverse, du résultat fini à la boucle">
    <div className={styles.reverseLayout} data-artifact={stage.kind}>
      <div className={styles.assembly} role="group" aria-live="polite" aria-label={stage.object}>
        <div className={styles.film} aria-hidden={active !== 0} data-playing={playing} onAnimationEnd={event => {
          if (event.target === event.currentTarget.firstElementChild) setPlaying(false);
        }}>
          <div className={styles.rush} />
          <span>Éclat<br /><small>Eau de parfum</small></span>
          {active === 0 && <button type="button" aria-label={playing ? "Arrêter la vidéo" : "Lire la vidéo"} onClick={() => setPlaying(!playing)}>
            <i aria-hidden="true" />{playing ? "Arrêter" : "Lire le film"}
          </button>}
        </div>
        <div className={styles.strips} aria-hidden={active !== 1}>
          <div><span>Écriture</span><em>Éclat. Eau de parfum.</em></div>
          <div><span>Plans</span><i /><i /><i /></div>
          <div><span>Son</span><b>{WAVE.map((height, index) => <i key={index} style={{ height }} />)}</b></div>
        </div>
        {active === 2 && <div className={styles.refs}>
          {["Client", "Scénario", "Croquis"].map((item, index) => <div key={item}><span className={styles.sprite} data-icon={index} />{item}</div>)}
        </div>}
        {active === 3 && <div className={styles.recipe}>
          <strong>montage.md</strong>
          <span>Ouvrir sur l’eau.</span><span>Révéler le flacon.</span><span>Finir sur le nom.</span>
        </div>}
        {active === 4 && <div className={styles.reel}>
          <span>Monter</span><span>Vérifier</span><span>Reprendre</span>
        </div>}
      </div>
      <div className={styles.reversePath} role="group" aria-label="Remonter du résultat">
        {STAGES.map((item, index) => <button
          className={styles.reverseStep}
          aria-pressed={index === active}
          key={item.name}
          onClick={() => { setPlaying(false); setActive(index); }}
          type="button"
        >
          <span>{item.name}</span>
        </button>)}
      </div>
      <button className={styles.rewind} type="button" onClick={() => { setPlaying(false); setActive((active + 1) % STAGES.length); }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><path d="M11 4 1 11l10 7V4Zm10 0-10 7 10 7V4Z" /></svg>
        {active === 4 ? "Revoir le résultat" : "Remonter d’un cran"}
      </button>
    </div>
  </MethodeShell>;
}
