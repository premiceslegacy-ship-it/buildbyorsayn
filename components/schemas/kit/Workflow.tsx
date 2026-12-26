import { ArrowRight, Check, Hand, Files } from "lucide-react";
import { KitFrame, type KitKey } from "./KitFrame";
import { ToolMark } from "./ToolMark";
import type { KitBaseProps } from "./types";
import styles from "./kit.module.css";

export type WorkflowStep = {
  actor: number;
  label: string;
  transfer?: string;
  tool?: string;
  humanValidation?: boolean;
};

export type WorkflowProps = KitBaseProps & {
  actors: readonly string[];
  steps: readonly WorkflowStep[];
  accentIndex: number;
};

export function Workflow({ actors, steps, accentIndex, ...frame }: WorkflowProps) {
  const keys: KitKey[] = [];
  if (steps.some((step) => step.transfer)) keys.push({ swatch: "arrow", label: "Ce qui passe d'une carte à la suivante" });
  if (steps.some((step) => step.humanValidation)) keys.push({ swatch: "human", label: "Un humain valide avant la suite" });
  if (steps[accentIndex]) keys.push({ swatch: "accent", label: "En vert : le passage qui compte ici" });
  const showActors = actors.length > 1;

  return <KitFrame {...frame} kind="workflow" keys={keys}>
    <ol className={styles.track} data-count={steps.length} data-variant="relay">
      {steps.map((step, index) => <li className={index === accentIndex ? styles.isAccent : undefined} data-human={step.humanValidation || undefined} key={`${step.label}-${index}`}>
        <div className={styles.station}>
          {step.humanValidation ? <span className={styles.humanCheck} aria-label="Validation humaine"><Hand /><Check /></span>
            : step.tool ? <ToolMark name={step.tool} size={44} /> : <Files aria-hidden="true" />}
          {step.humanValidation && step.tool ? <ToolMark name={step.tool} size={28} /> : null}
        </div>
        <div className={styles.trackCard}>
          {showActors ? <span className={styles.trackWho}>{actors[step.actor]}</span> : null}
          <strong>{step.label}</strong>
          {step.transfer ? <span className={styles.trackTransfer}><ArrowRight aria-hidden="true" />{step.transfer}</span> : null}
        </div>
      </li>)}
    </ol>
  </KitFrame>;
}
