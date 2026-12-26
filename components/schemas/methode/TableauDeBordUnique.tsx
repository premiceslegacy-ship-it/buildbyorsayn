"use client";

import { useId, useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const METRICS = [
  { name: "Découvert", value: "120", task: "Teste une autre accroche" },
  { name: "Parlé", value: "24", task: "Pose une question" },
  { name: "Offre", value: "8", task: "Clarifie ton offre" },
  { name: "Payé", value: "2", task: "Relance tes devis" },
  { name: "Heures", value: "12 h", task: "Délègue les relances" },
] as const;

export function TableauDeBordUnique() {
  const [active, setActive] = useState(1);
  const metric = METRICS[active];
  const gradient = useId();

  return <MethodeShell variant="dashboard" label="Exemple de cinq chiffres, du premier contact aux heures">
    <div className={styles.screen}>
    <div className={styles.dashboardExample}>Exemple · cette semaine</div>
    <div className={styles.dashboardTrack}>
      <svg className={styles.fluid} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor="#dbfff1" /><stop offset=".13" stopColor="#22d96e" /><stop offset=".74" stopColor="#034927" /><stop offset="1" stopColor="#22d96e" />
          </linearGradient>
        </defs>
        <path fill={`url(#${gradient})`} d="M5 10Q160 0 210 48T430 97T645 120T990 140L990 146Q710 141 620 136T350 123T113 83L5 82Z" />
        <path stroke="#b9f5cf" opacity=".8" fill="none" strokeWidth="3" d="M5 10Q160 0 210 48T430 97T645 120T990 140" />
      </svg>
      {METRICS.map((item, index) => <button
        className={styles.dashboardMetric}
        aria-label={`${item.name}, ${item.value}`}
        aria-pressed={index === active}
        key={item.name}
        onClick={() => setActive(index)}
        type="button"
      >
        <span className={styles.metricValue}>{item.value}</span>
        <span className={styles.metricName}>{item.name}</span>
        {index === active && <i aria-hidden="true" />}
      </button>)}
    </div>
    <div className={styles.weekFocus} aria-live="polite" aria-atomic="true">
      <span>Travail de la semaine</span>
      <strong>{metric.task}</strong>
    </div>
    </div>
  </MethodeShell>;
}
