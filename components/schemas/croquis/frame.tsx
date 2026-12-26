"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./croquis.module.css";

type Scene = {
  image: string;
  description: string;
  portrait?: boolean;
  beats?: boolean;
};

function Paper({ description, beats, children }: Pick<Scene, "description" | "beats"> & { children: ReactNode }) {
  const paper = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = paper.current;
    if (!node || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches || !("IntersectionObserver" in window)) return;

    const image = node.querySelector("img");
    const reveal = () => { node.dataset.visible = "true"; };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (image && !image.complete) image.addEventListener("load", reveal, { once: true });
      else reveal();
    });
    node.dataset.visible = "false";
    observer.observe(node);
    return () => {
      observer.disconnect();
      image?.removeEventListener("load", reveal);
    };
  }, []);

  return (
    <figure className={styles.paper} aria-label={description} ref={paper} data-beats={beats}>
      {children}
    </figure>
  );
}

function Drawing({ image, portrait }: Pick<Scene, "image" | "portrait">) {
  return (
    <picture>
      {portrait && <source media="(max-width: 600px)" srcSet={`/croquis/${image}-mobile.webp`} width={3} height={4} />}
      <img src={`/croquis/${image}.webp`} width={1672} height={941} alt="" decoding="async" loading="lazy" draggable={false} />
    </picture>
  );
}

export function Sketch({ description, beats, ...scene }: Scene) {
  return (
    <Paper description={description} beats={beats}>
      <span className={styles.art}><Drawing {...scene} /></span>
    </Paper>
  );
}

type TwoStates = Scene & { alternate: string; action: string; undo: string; note?: string };

export function ToggleSketch({ description, image, alternate, portrait, action, undo, note }: TwoStates) {
  return (
    <Paper description={description}>
      <details className={styles.toggle}>
        <summary>
          <span className={styles.art}>
            <Drawing image={image} portrait={portrait} />
            <Drawing image={alternate} portrait={portrait} />
          </span>
          <span className={styles.action}>
            <span>{action}</span>
            <span>{undo}</span>
          </span>
        </summary>
      </details>
      {note && <figcaption className={styles.note}>{note}</figcaption>}
    </Paper>
  );
}

export function CroquisConcurrent() {
  return <ToggleSketch
    image="concurrent"
    alternate="concurrent-jour"
    portrait
    description="Ma concurrente. Quand tu déplaces la lampe, son ombre géante disparaît. Elle est de ta taille."
    action="Soulève la lampe"
    undo="Baisse la lampe"
  />;
}

export function CroquisTemps() {
  return (
    <Paper description="Prévu et réel. En un mois, on fait moins que prévu. En trois ans, on peut aller bien plus loin.">
      <span className={styles.art}>
        <Drawing image="temps" portrait />
        <input
          className={styles.timeline}
          type="range"
          min={1}
          max={36}
          defaultValue={1}
          aria-label="Avance dans le temps, en mois"
          onInput={({ currentTarget }) => {
            const month = currentTarget.valueAsNumber;
            currentTarget.setAttribute("aria-valuetext", month === 36 ? "Trois ans" : `${month} mois`);
          }}
        />
      </span>
      <span className={styles.control}>Déplace le point</span>
    </Paper>
  );
}
