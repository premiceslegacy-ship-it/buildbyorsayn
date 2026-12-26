"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, Aperture, Clapperboard, Globe, Handshake, Layers, Megaphone, PenTool, ShoppingBag, Smartphone, Workflow, type LucideIcon } from "lucide-react";
import styles from "./ParcoursTimeline.module.css";

type Guide = { id: string; title: string };
const icons: Record<string, LucideIcon> = {
  "b6-v1": Aperture, "b6-v2": Globe, "b6-v3": Smartphone, "b6-v4": Clapperboard,
  "b6-v5": ShoppingBag, "b6-v6": Megaphone, "b6-v7": PenTool, "b6-v8": Handshake,
  "b6-v9": Layers, "b6-v10": Workflow,
};
const storageKey = "build.metier.v1";
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(storageKey, notify);
  return () => { window.removeEventListener("storage", notify); window.removeEventListener(storageKey, notify); };
}
function snapshot() {
  try { return window.localStorage.getItem(storageKey); } catch { return null; }
}
function select(id: string) {
  try { window.localStorage.setItem(storageKey, id); } catch { return; }
  window.dispatchEvent(new Event(storageKey));
}
function href(id: string) { return `/blocs/6/lire?chapter=${encodeURIComponent(id)}&mode=text`; }
function label(guide: Guide) { return guide.title.split(/[:,]/, 1)[0].trim(); }

export function SelectedTrade({ guides }: { guides: readonly Guide[] }) {
  const selected = useSyncExternalStore(subscribe, snapshot, () => null);
  const guide = guides.find(({ id }) => id === selected);
  if (!guide) return null;
  return <Link className={styles.selected} href={href(guide.id)}>Ma fiche · {label(guide)} <ArrowUpRight aria-hidden="true" /></Link>;
}

export function TradePicker({ guides }: { guides: readonly Guide[] }) {
  const selected = useSyncExternalStore(subscribe, snapshot, () => null);
  return <section className={styles.trades} aria-label="Fiches métier">
    <h3>Quel est ton métier&nbsp;?</h3>
    <ul>{guides.map((guide) => {
      const Icon = icons[guide.id] ?? Layers;
      return <li key={guide.id}><Link href={href(guide.id)} aria-current={guide.id === selected ? "true" : undefined} onClick={() => select(guide.id)}>
        <span><Icon aria-hidden="true" /></span>{label(guide)}
      </Link></li>;
    })}</ul>
  </section>;
}
