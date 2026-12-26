"use client";

import { useState } from "react";
import { MethodeShell } from "./MethodeShell";
import styles from "./methode.module.css";

const TASKS = [
  { day: "Lun", name: "Appel client", route: "people", reason: "Ton client veut t’entendre" },
  { day: "Mar", name: "Monter la vidéo", route: "loop", reason: "Le montage se répète" },
  { day: "Mer", name: "Choisir la pub", route: "people", reason: "Tu connais tes clients" },
  { day: "Jeu", name: "Trier les messages", route: "loop", reason: "Le tri se répète" },
] as const;

export function TonTempsEtLeSien() {
  const [routes, setRoutes] = useState<string[]>(TASKS.map((task) => task.route));
  const [picked, setPicked] = useState<number>();

  function switchRoute(index: number) {
    setPicked(index);
    setRoutes((current) => current.map((route, item) => item === index ? route === "people" ? "loop" : "people" : route));
  }

  return <MethodeShell variant="time" label="Une semaine, entre boucles et matinées avec les gens">
    <div className={styles.agenda} role="group" aria-label="Agenda de la semaine. Touche une tâche pour la déplacer.">
      <strong>Ma semaine</strong>
      <div className={styles.taskHeadings}><span>Mes matins</span><span>Mes boucles</span></div>
      {TASKS.map((task, index) => {
        const route = routes[index];
        const destination = route === "people" ? "Matinée" : "Boucle";
        return <div key={task.day} className={styles.day}>
          <span>{task.day}</span>
          <button className={styles.taskMover}
          data-route={route}
          aria-label={`${task.name}, ${destination}. Activer pour changer de place.`}
          aria-pressed={route === "people"}
          onClick={() => switchRoute(index)}
          type="button"
        >
          <span>{task.name}</span>
          </button>
        </div>;
      })}
      <div className={styles.day}><span>Ven</span><strong>Décider de la suite</strong></div>
    </div>
    <div className={styles.reason} aria-live="polite">{picked == null ? "Touche pour déplacer" : TASKS[picked].reason}</div>
  </MethodeShell>;
}
