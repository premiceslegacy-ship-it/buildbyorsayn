import { RotateCcw } from "lucide-react";
import { KitFrame } from "./KitFrame";
import { ToolMark } from "./ToolMark";
import type { KitBaseProps } from "./types";
import styles from "./kit.module.css";

export type CycleStep = {
  label: string;
  detail?: string;
  tool?: string;
};

export type CycleProps = KitBaseProps & {
  steps: readonly CycleStep[];
  entryIndex: number;
  centerLabel?: string;
};

/** Une boucle : les étapes dans l'ordre, puis un retour au début qui passe sous les cartes, jamais à travers. */
export function Cycle({ steps, entryIndex, centerLabel = "On recommence, en mieux", ...frame }: CycleProps) {
  return <KitFrame
    {...frame}
    kind="cycle"
    keys={[
      ...(steps[entryIndex] ? [{ swatch: "accent" as const, label: "En vert : par où tu entres dans la boucle" }] : []),
      { swatch: "loop", label: "La dernière étape renvoie à la première" },
    ]}
  >
    <div className={styles.cycle} data-count={steps.length}>
      <ol className={styles.orbit}>
        {steps.map((step, index) => {
          const outbound = Math.ceil(steps.length / 2);
          const returning = index >= outbound;
          const count = returning ? steps.length - outbound : outbound;
          const slot = returning ? steps.length - 1 - index : index;
          return <li key={`${step.label}-${index}`} className={index === entryIndex ? styles.isAccent : undefined}
            style={{ "--order": index, gridColumn: `${slot * 12 / count + 1} / span ${12 / count}`, gridRow: returning ? 3 : 1 } as React.CSSProperties}
            data-returning={returning || undefined}>
            <span className={styles.trackDot}>{index + 1}</span>
            <div className={styles.trackCard}>
              {step.tool ? <ToolMark name={step.tool} size={40} /> : null}
              <strong>{step.label}</strong>
              {step.detail ? <p>{step.detail}</p> : null}
            </div>
          </li>;
        })}
      </ol>
      <div className={styles.cycleReturn}><RotateCcw aria-hidden="true" /><span>{centerLabel}</span></div>
    </div>
  </KitFrame>;
}
