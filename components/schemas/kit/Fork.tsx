import { Check, X } from "lucide-react";
import { KitFrame } from "./KitFrame";
import type { KitBaseProps } from "./types";
import styles from "./kit.module.css";

export type ForkOutcome = {
  label: string;
  condition: string;
  recommended?: boolean;
  rejected?: boolean;
};

export type ForkProps = KitBaseProps & {
  situation: string;
  outcomes: readonly ForkOutcome[];
};

export function Fork({ situation, outcomes, ...frame }: ForkProps) {
  return <KitFrame {...frame} kind="fork" keys={outcomes.some((outcome) => outcome.recommended) ? [{ swatch: "accent", label: "En vert : le chemin conseillé" }] : undefined}>
    <div className={styles.fork}>
      <div className={styles.forkSituation}><strong>{situation}</strong></div>
      <svg className={styles.branches} aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none">
        {outcomes.map((outcome, index) => {
          const x = (index + .5) * 1000 / outcomes.length;
          return <path key={outcome.label} className={outcome.recommended ? styles.isAccent : undefined}
            d={`M500 0 C500 56 ${x} 34 ${x} 100`} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <div className={styles.forkBranches} style={{ "--kit-count": outcomes.length } as React.CSSProperties}>{outcomes.map((outcome) => <article className={outcome.recommended ? styles.isAccent : outcome.rejected ? styles.forkRejected : undefined} key={outcome.label}>
        <span>{outcome.recommended ? <Check aria-hidden="true" /> : outcome.rejected ? <X aria-hidden="true" /> : null}</span>
        <strong>{outcome.label}</strong><p>{outcome.condition}</p>
      </article>)}</div>
    </div>
  </KitFrame>;
}

