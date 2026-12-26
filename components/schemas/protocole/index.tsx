import { LocataireVsCapitalDiagram } from "../protocole.tsx";
import { createCourseVisualComponent } from "./kit-instance";
import { PROTOCOLE_ZERO_VISUALS } from "./protocole-zero";


export const PROTOCOLE_VISUAL_CATALOG = [
  { name: "LocataireVsCapitalDiagram", kind: "schema" as const, chapter: "introduction", template: "curves" as const, component: LocataireVsCapitalDiagram },
  ...PROTOCOLE_ZERO_VISUALS.map((definition) => ({
    ...definition,
    component: createCourseVisualComponent(definition, "protocole"),
  })),
];
