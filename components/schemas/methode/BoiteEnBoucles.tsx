"use client";

import { useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const JOBS = [
  { name: "Marché", ai: "Trie les avis", human: "Choisis ton public", keep: false, x: 27, y: 31 },
  { name: "Contenu et pubs", ai: "Prépare les variantes", human: "Donne ta voix", keep: true, x: 50, y: 20 },
  { name: "Vente", ai: "Prépare tes rendez-vous", human: "Parle au client", keep: true, x: 73, y: 31 },
  { name: "Fabrication", ai: "Monte la vidéo", human: "Valide le rendu", keep: false, x: 81, y: 57 },
  { name: "Suivi", ai: "Répond aux questions", human: "Gère les exceptions", keep: false, x: 65, y: 79 },
  { name: "Argent", ai: "Repère les retards", human: "Valide les relances", keep: false, x: 35, y: 79 },
  { name: "Décisions", ai: "Compare les options", human: "Tranche", keep: true, x: 19, y: 57 },
] as const;


export function BoiteEnBoucles() {
  const [mode, setMode] = useState<"today" | "after">("today");
  const [active, setActive] = useState(3);
  const job = JOBS[active];

  return <MethodeShell variant="business" label="Sept métiers autour de toi, avec leurs boucles">
    <div className={styles.businessModes} role="group" aria-label="Comparer la boîte">
      <button type="button" aria-pressed={mode === "today"} onClick={() => setMode("today")}>Aujourd’hui</button>
      <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>Après</button>
    </div>
    <div className={styles.businessMap} data-mode={mode}>
      <div className={styles.box} aria-hidden="true">
        <div className={styles.duo} />
        <svg className={styles.tangle} viewBox="0 0 1000 562" fill="none" stroke="#E3FFEF" strokeWidth="2">
          {JOBS.map(({name, x, y}, index) => <path key={name}
            d={`M500 310 C${x*10} ${450-index*55} ${730-index*80} ${y*4} ${x*10} ${y*5.62}`} />)}
        </svg>
        {JOBS.map(({name, x, y}, index) => <div key={name} className={styles.halo}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${index * 110}ms` }}><i /></div>)}
      </div>
      <div className={styles.jobs} role="group" aria-label="Explorer les sept métiers">
        {JOBS.map(({name, x, y, keep}, index) => <button
          className={styles.jobNode} key={name} type="button" aria-pressed={active === index}
          style={{left:`${x}%`, top:`${y * 0.5625}cqw`}}
          aria-label={`${name}, ${mode === "today" || keep ? "toi" : "boucle"}`}
          onClick={() => setActive(index)}
        ><span>{name}</span></button>)}
      </div>
      <strong className={styles.ownerCore}>{mode === "today" ? "Toi" : "Toi et ton client"}</strong>
    </div>
    <div className={styles.businessDetail} aria-live="polite" aria-atomic="true">
      <strong key={job.name}>{job.name}</strong>
      <div><span>L’IA</span><b>{job.ai}</b></div>
      <div><span>Toi</span><b>{job.human}</b></div>
      <small>{mode === "today" ? "Tu fais tout" : "Tu gardes clients, contenu et décisions"}</small>
    </div>
  </MethodeShell>;
}
