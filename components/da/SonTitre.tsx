"use client";

import { useEffect, useRef, useState } from "react";
import { DaIcon } from "./DaIcon";

/**
 * Petite expérience sonore du titre : un son discret quand un mot devient objet, un autre quand il revient.
 * Les sons viennent de la banque personnelle de Samuel (fichiers légers, chargés quand le son s'allume).
 * Allumé par défaut. Les navigateurs bloquent le son avant un geste du visiteur : il part dès le premier clic, toucher ou touche.
 * Il ne joue que quand le titre est à l'écran. Le bouton haut-parleur le coupe ou le remet (choix gardé dans le navigateur).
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
  // le son est voulu par défaut : le bouton l'affiche allumé, sauf si le visiteur l'a coupé lors d'une visite précédente
  const [actif, setActif] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);
  const actifRef = useRef(true);
  const visibleRef = useRef(true);

  const preparer = () => {
    if (!ctxRef.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctxRef.current = new Ctor();
    }
    void ctxRef.current.resume();
    for (const url of new Set(Object.values(FICHIERS))) void charger(ctxRef.current, url);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || lireChoix() === "off") {
      actifRef.current = false;
      // l'état affiché suit au rendu suivant (le choix vient du navigateur, inconnu côté serveur)
      const id = requestAnimationFrame(() => setActif(false));
      return () => cancelAnimationFrame(id);
    }
    // certains navigateurs laissent déjà jouer le son ; sinon le premier geste du visiteur le débloque
    preparer();
    const geste = () => { if (actifRef.current) preparer(); };
    const evenements = ["pointerdown", "mousedown", "touchend", "keydown"] as const;
    evenements.forEach((e) => window.addEventListener(e, geste, { once: true, passive: true }));
    return () => evenements.forEach((e) => window.removeEventListener(e, geste));
  }, []);

  // le son ne joue que tant que le titre est à l'écran : plus bas dans la page, silence
  useEffect(() => {
    const titre = document.querySelector(".hero__titre");
    if (!titre) return;
    const obs = new IntersectionObserver(([entree]) => { visibleRef.current = entree.isIntersecting; }, { threshold: 0.4 });
    obs.observe(titre);
    return () => obs.disconnect();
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
        if (avant === undefined || !actifRef.current || !visibleRef.current || !ctx || ctx.state !== "running" || document.hidden) return;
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
      actifRef.current = true;
      setActif(true);
      preparer();
    }
  };

  return (
    <button type="button" className="son-titre" onClick={basculer} aria-pressed={actif} aria-label={actif ? "Couper le son" : "Activer le son"}>
      <DaIcon name={actif ? "volume" : "mute"} />
    </button>
  );
}
