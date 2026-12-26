"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import styles from "./kit.module.css";

type AccentStyle = CSSProperties & { "--kit-em": string };

/** Une entrée de légende : la pastille montre le codage visuel, le texte dit ce qu'il veut dire. */
export type KitKey = { swatch: "accent" | "muted" | "human" | "arrow" | "loop"; label: string };

/** Mention des maquettes de sites : le style visuel est une illustration, pas une référence de design. */
export const SITE_DESIGN_DISCLAIMER = "Maquette d'illustration : regarde la structure et les mots. Le style visuel n'est pas un modèle de design à copier.";

export function KitFrame({ title, description, ariaLabel, accent = "#22d96e", kind, legend, keys, disclaimer, children }: {
  title: string;
  description: string;
  ariaLabel: string;
  accent?: string;
  kind: string;
  /** Phrase courte qui dit comment lire le schéma. */
  legend?: string;
  /** Codage visuel propre au gabarit (vert, main, flèche…). */
  keys?: readonly KitKey[];
  /** Petite mention sous la légende (maquettes de sites). */
  disclaimer?: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const style: AccentStyle = { "--kit-em": accent };
  const shownKeys = (keys ?? []).map((key) => key.label.trim()).filter(Boolean);
  const accessibleName = [title, ariaLabel, description, legend, ...shownKeys, disclaimer]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .filter((part, index, parts) => parts.indexOf(part) === index)
    .join(" ");

  return <motion.figure
    className={styles.frame}
    data-kit-schema={kind}
    role="img"
    aria-label={accessibleName}
    style={style}
    initial={{ opacity: 1, y: 12, scale: .985 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, amount: .15 }}
    onViewportEnter={(entry) => {
      if (!reduceMotion) entry?.target.setAttribute("data-arrived", "");
    }}
    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 158, damping: 25, mass: 1 }}
  >
    <div className={styles.canvas}>
      <figcaption className={styles.frameHeader}><h3>{title}</h3></figcaption>
      <div className={styles.body}>{children}</div>
    </div>
  </motion.figure>;
}
