"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown, LockKeyhole } from "lucide-react";
import { TradePicker, SelectedTrade } from "./TradePicker";
import { animateAppElement } from "@/lib/ui/motion";
import { playAppSound } from "@/lib/ui/sound";
import type { ParcoursStage } from "@/lib/parcours";
import styles from "./ParcoursTimeline.module.css";

const STATE_LABELS = {
  done: "Terminé",
  here: "Ici",
  next: "Ensuite",
  locked: "Verrouillé",
} as const;

export function ParcoursTimeline({ stages, userId }: { stages: readonly ParcoursStage[]; userId?: string }) {
  const stageElements = useRef(new Map<string, HTMLLIElement>());
  const [unlockedStage, setUnlockedStage] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    const activeIndex = stages.findIndex((stage) => stage.state === "here");
    if (activeIndex < 0) return;
    const activeStage = stages[activeIndex];
    const storageKey = `build.parcours.revealed.v1:${encodeURIComponent(userId)}`;
    let previousId: string | null;
    try {
      previousId = window.localStorage.getItem(storageKey);
    } catch {
      return;
    }
    const previousIndex = previousId ? stages.findIndex((stage) => stage.id === previousId) : -1;
    if (previousIndex < 0) {
      try { window.localStorage.setItem(storageKey, activeStage.id); } catch { /* Optional reveal memory. */ }
      return;
    }
    if (activeIndex <= previousIndex) return;
    const marker = stageElements.current.get(activeStage.id)?.querySelector<HTMLElement>("[data-stage-marker]");
    if (!marker) return;

    let timer: number | undefined;
    let observer: IntersectionObserver | undefined;
    const reveal = () => {
      setUnlockedStage(activeStage.id);
      animateAppElement(marker, [{ opacity: .55, transform: "scale(.78)" }, { opacity: 1, transform: "scale(1)" }], "rebond");
      void playAppSound("confirm");
      try { window.localStorage.setItem(storageKey, activeStage.id); } catch { /* Optional reveal memory. */ }
      timer = window.setTimeout(() => setUnlockedStage(null), 1200);
    };

    if (typeof IntersectionObserver === "undefined") {
      reveal();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          reveal();
        }
      }, { threshold: .2 });
      observer.observe(marker);
    }
    return () => {
      observer?.disconnect();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [stages, userId]);

  return <section className={styles.timeline} aria-labelledby="parcours-title">
    <header className={styles.header}>
      <div className={styles.destination} aria-hidden="true" />
      <h2 id="parcours-title">Une boîte où l’IA porte le gros du travail.</h2>
      {stages.map((stage) => stage.tradeGuides.length && stage.state !== "locked" ? <SelectedTrade key={stage.id} guides={stage.tradeGuides} /> : null)}
    </header>
    <ol className={styles.stages}>
      {stages.map((stage) => <li
        className={styles.stage}
        data-state={stage.state}
        data-just-unlocked={unlockedStage === stage.id ? "true" : undefined}
        key={stage.id}
        ref={(element) => { if (element) stageElements.current.set(stage.id, element); else stageElements.current.delete(stage.id); }}
      >
        <span className={styles.marker} data-stage-marker="" aria-hidden="true">
          {stage.state === "done" ? <Check /> : stage.state === "locked" ? <LockKeyhole /> : stage.number}
        </span>
        <details className={styles.stop} open={stage.state === "here"}>
          <summary>
            <Image className={styles.poster} src={stage.image} alt="" width={320} height={180} sizes="(max-width: 734px) 140px, 220px" />
            <span className={styles.heading}>
              <span className={styles.state}>{STATE_LABELS[stage.state]}</span>
              <strong>{stage.title}</strong>
            </span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div className={styles.inside}>
            <p>{stage.result}</p>
            {stage.progress > 0 && stage.progress < 100 ? <span className={styles.progress} role="img" aria-label={`${stage.progress} % terminé`}><i style={{ width: `${stage.progress}%` }} /></span> : null}
            <Link className={styles.action} href={stage.state === "here" ? stage.nextChapter?.href ?? stage.href : stage.href} aria-current={stage.state === "here" ? "step" : undefined}>
              {stage.state === "here" && stage.nextChapter ? stage.nextChapter.title : stage.action}
              {stage.state === "locked" ? <LockKeyhole aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
            </Link>
            {stage.state !== "locked" && stage.tradeGuides.length > 0 ? <TradePicker guides={stage.tradeGuides} /> : null}
          </div>
        </details>
      </li>)}
    </ol>
  </section>;
}
