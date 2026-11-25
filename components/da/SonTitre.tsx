"use client";

import { useEffect, useRef, useState } from "react";
import { DaIcon } from "./DaIcon";

/**
 * Petite expérience sonore du titre : un son discret quand un mot devient objet, un autre quand il revient.
 * Les sons viennent de la banque personnelle de Samuel (fichiers légers, chargés quand le son s'allume).
 * Les navigateurs interdisent le son avant un geste du visiteur : il s'active au premier clic, toucher ou touche,
 * sauf si le visiteur l'a coupé (choix gardé dans le navigateur). Le bouton haut-parleur le coupe ou le remet.
 */
type Son = "monde-in" | "monde-out" | "business-in" | "business-out";

const CLE = "build-son-titre";

function lireChoix(): "on" | "off" | null {
  try {
    const v = window.localStorage.getItem(CLE);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

function ecrireChoix(v: "on" | "off") {
  try {
    window.localStorage.setItem(CLE, v);
  } catch {
    // stockage indisponible : le choix vaut pour cette visite
  }
}

/** Sons de la banque personnelle (apparition, validation, souffle doux), convertis en AAC léger dans public/da/sons. */
const FICHIERS: Record<Son, string> = {
  "monde-in": "/da/sons/planete.m4a",
  "business-in": "/da/sons/billets.m4a",
  "monde-out": "/da/sons/retour.m4a",
  "business-out": "/da/sons/retour.m4a",
};
const VOLUME: Record<Son, number> = { "monde-in": 0.55, "business-in": 0.45, "monde-out": 0.3, "business-out": 0.3 };

const tampons = new Map<string, Promise<AudioBuffer | null>>();

function charger(ctx: AudioContext, url: string) {
  let p = tampons.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => null);
    tampons.set(url, p);
  }
  return p;
}

function jouer(ctx: AudioContext, son: Son) {
  void charger(ctx, FICHIERS[son]).then((buffer) => {
    if (!buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = VOLUME[son];
    src.connect(g).connect(ctx.destination);
    src.start();
  });
}

export function SonTitre() {
  const [actif, setActif] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const actifRef = useRef(false);

  const allumer = () => {
    if (!ctxRef.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctxRef.current = new Ctor();
    }
    void ctxRef.current.resume();
    for (const url of new Set(Object.values(FICHIERS))) void charger(ctxRef.current, url);
    actifRef.current = true;
    setActif(true);
  };

  // premier geste du visiteur : le son s'allume, sauf s'il l'a coupé lors d'une visite précédente
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (lireChoix() === "off") return;
    const geste = () => { if (!actifRef.current && lireChoix() !== "off") allumer(); };
    window.addEventListener("pointerdown", geste, { once: true });
    window.addEventListener("keydown", geste, { once: true });
    return () => {
      window.removeEventListener("pointerdown", geste);
      window.removeEventListener("keydown", geste);
    };
  }, []);

  // suit l'avancée des animations CSS du titre et joue un son aux deux moments de bascule
  useEffect(() => {
    let raf = 0;
    const precedent = new Map<Animation, number>();
    const tour = () => {
      raf = requestAnimationFrame(tour);
      const ctx = ctxRef.current;
      document.querySelectorAll<HTMLElement>(".ma__obj").forEach((el) => {
        const anim = el.getAnimations().find((a) => (a as CSSAnimation).animationName === "ma-obj");
        if (!anim) return;
        const p = anim.effect?.getComputedTiming().progress ?? null;
        if (p === null) return;
        const avant = precedent.get(anim);
        precedent.set(anim, p);
        if (avant === undefined || !actifRef.current || !ctx || document.hidden) return;
        const mot = el.closest(".ma--decale") ? "business" : "monde";
        if (avant < 0.38 && p >= 0.38) jouer(ctx, `${mot}-in`);
        if (avant < 0.86 && p >= 0.86) jouer(ctx, `${mot}-out`);
      });
    };
    raf = requestAnimationFrame(tour);
    return () => cancelAnimationFrame(raf);
  }, []);

  const basculer = () => {
    if (actif) {
      actifRef.current = false;
      setActif(false);
      ecrireChoix("off");
    } else {
      ecrireChoix("on");
      allumer();
    }
  };

  return (
    <button type="button" className="son-titre" onClick={basculer} aria-pressed={actif} aria-label={actif ? "Couper le son" : "Activer le son"}>
      <DaIcon name={actif ? "volume" : "mute"} />
    </button>
  );
}
