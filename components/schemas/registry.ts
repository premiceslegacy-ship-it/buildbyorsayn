import { createElement, type ComponentType, type ReactElement } from "react";
import { COFFRE_VISUAL_CATALOG } from "./coffre";
import { DOCTRINE_VISUAL_CATALOG } from "./doctrine";
import { INTRO_VISUAL_CATALOG } from "./intro";
import { PROTOCOLE_VISUAL_CATALOG } from "./protocole/index";
import { CarteDuMessageDiagram } from "./fondations/ecrire";
import { CroyanceVersQuestionDiagram, EchelleEngagementDiagram } from "./fondations/etat-esprit";
import { DecisionHumaineDiagram, SousLeMotLaSceneDiagram } from "./fondations/comprendre";
import { LeCheminDuMessageDiagram } from "./fondations/intro";
import { PubsQuiNeFontPasPubDiagram, TroisTempsAttentionDiagram, UneIdeeUnePersonneDiagram } from "./fondations/attention";
import { ObjectionQuestionCacheeDiagram, QuatreQuestionsDeVenteDiagram } from "./fondations/vendre";
import { DeLideeALURLDiagram } from "./fondations/intro-url";
import { QuestionsAvantOutilsDiagram } from "./fondations/penser";
import { QuiFaitQuoiIADiagram, ValiseDuContexteDiagram } from "./fondations/environnement";
import { BriefPhotoAnnoteMockup, LandingGeneriqueContreMarqueMockup } from "./fondations/visuels";
import { AnatomiePremierEcranMockup, TrajetDeDecisionDiagram } from "./fondations/site-web";
import { DepotVersHebergeurDiagram, DuDossierAuDomaineDiagram, OuvrirOuClonerMockup, RemiseDesClesDiagram } from "./fondations/url";
import { CeQueTuPossedesDiagram, PremierProjetVersMethodeDiagram } from "./fondations/seuil";
import { PremierWorkflowVisibleDiagram } from "./hermes/01-intro";
import { PremierEssaiTerminalMockup, TerminalInstallationHermesMockup } from "./hermes/02-installer-et-essayer";
import { FilmDuDernierDevisDiagram, SymptomeTroisCausesDiagram } from "./hermes/04-regarder-le-vrai-travail";
import { DevisEnQuatreLotsDiagram } from "./hermes/05-decouper-le-travail";
import { QuatreFichiersQuatreQuestionsDiagram, SoulMdAnnoteMockup } from "./hermes/06-identite-memoire-contexte";
import { TelegramDevisAvecValidationMockup, TicketQuatreEtatsDiagram } from "./hermes/07-du-message-au-dossier";
import { MainAvantLeMondeExterieurDiagram, TrousseauMinimalDiagram } from "./hermes/08-droits-outils-couts";
import { FicheMissionRemplieMockup, QuatreCartesQuiCassentDiagram } from "./hermes/09-preparer-un-pilote";
import { DeuxCouloirsMemeTestDiagram, ErreurVersNouveauTestDiagram } from "./hermes/10-tester-avant-de-garder";
import { CinqTiroirsDuSavoirDiagram, ValiseClientBoiteMethodeDiagram } from "./hermes/11-garder-le-savoir-faire";
import { OffreCRMAvantApresMockup, PreuveAuMemeNiveauDiagram } from "./hermes/12-expliquer-loffre";
import { MessageVersFicheCRMDiagram, QuestionsQuiOuvrentUneRouteDiagram } from "./hermes/13-qualifier-et-livrer";
import { DesaccordVisibleDiagram, FederatedBrainDiagramV2 } from "./hermes/14-relier-lequipe";
import { PasseportDuDossierDiagram, RelaisDuDossierDiagram } from "./hermes/15-suivre-les-passages";
import { SourceEtCopiesDateesDiagram, ValeurQuiChangeDiagram } from "./hermes/16-ranger-les-informations";
import { DossierSkillReelMockup, SkillCommeDossierOuvertDiagram } from "./hermes/17-transformer-en-skill";
import { LireAgirRelireDiagram } from "./hermes/18-connecter-les-outils";
import { ParcoursProspectCompletDiagram, WorkflowCrossPoleDiagramV2 } from "./hermes/19-faire-passer-le-dossier";
import { EscalierDesDroitsDiagram, SortieDeSecoursDiagram, TableauAvantApresPiloteMockup } from "./hermes/20-commencer-petit";
import { ArborescencePiloteTerminalMockup, PassationEnSixCartesDiagram } from "./hermes/21-laisser-un-dossier";
import { CalendrierTachePlanifieeMockup, TerminalCronEtHistoriqueMockup, VeillePlanifieeAvecFreinDiagram } from "./hermes/22-planifier-sans-perdre-la-main";
import { BoiteEnBoucles, CheminInverse, MemeBoucleAutreMetier, ModeleRemplacable, OrganigrammeDuResultat, TableauDeBordUnique, TonTempsEtLeSien } from "./methode";
import { CroquisConcurrent, CroquisDeuxCentsTests, CroquisMasse, CroquisPorte, CroquisRole, CroquisTemps, CroquisTribune, CroquisVision } from "./croquis";

export type ReaderVisualKind = "maquette" | "schema";
export type ReaderVisualComponent = ComponentType;
export type ReaderVisualCourse = "coffre" | "fondations" | "general" | "hermes";
export type ReaderVisualCatalogEntry = {
  name: string;
  kind: ReaderVisualKind;
  course: ReaderVisualCourse;
  component: ReaderVisualComponent;
};

function normalizeVisualName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .toLocaleLowerCase("fr");
}

function registry(entries: ReadonlyArray<readonly [string, ReaderVisualComponent]>) {
  return new Map(entries.map(([name, component]) => [normalizeVisualName(name), component]));
}

export const READER_VISUAL_CATALOG: readonly ReaderVisualCatalogEntry[] = [
  ...COFFRE_VISUAL_CATALOG.map(({ name, kind, component }) => ({ name, kind, course: "coffre" as const, component })),
  ...DOCTRINE_VISUAL_CATALOG.map(({ name, kind, component }) => ({ name, kind, course: "general" as const, component })),
  ...INTRO_VISUAL_CATALOG.map(({ name, kind, component }) => ({ name, kind, course: "general" as const, component })),
  ...PROTOCOLE_VISUAL_CATALOG.map(({ name, kind, component }) => ({ name, kind, course: "general" as const, component })),
  { name: "CroquisRole", kind: "schema", course: "fondations", component: CroquisRole },
  { name: "CroquisPorte", kind: "schema", course: "fondations", component: CroquisPorte },
  { name: "CroquisTemps", kind: "schema", course: "fondations", component: CroquisTemps },
  { name: "CroquisVision", kind: "schema", course: "fondations", component: CroquisVision },
  { name: "CroquisTribune", kind: "schema", course: "fondations", component: CroquisTribune },
  { name: "CroquisConcurrent", kind: "schema", course: "fondations", component: CroquisConcurrent },
  { name: "CroquisMasse", kind: "schema", course: "fondations", component: CroquisMasse },
  { name: "CroquisDeuxCentsTests", kind: "schema", course: "coffre", component: CroquisDeuxCentsTests },
  { name: "ModeleRemplacable", kind: "schema", course: "coffre", component: ModeleRemplacable },
  { name: "BoiteEnBoucles", kind: "schema", course: "coffre", component: BoiteEnBoucles },
  { name: "MemeBoucleAutreMetier", kind: "schema", course: "coffre", component: MemeBoucleAutreMetier },
  { name: "TableauDeBordUnique", kind: "schema", course: "coffre", component: TableauDeBordUnique },
  { name: "TonTempsEtLeSien", kind: "schema", course: "coffre", component: TonTempsEtLeSien },
  { name: "CheminInverse", kind: "schema", course: "fondations", component: CheminInverse },
  { name: "OrganigrammeDuResultat", kind: "schema", course: "fondations", component: OrganigrammeDuResultat },
  { name: "LeCheminDuMessage", kind: "schema", course: "fondations", component: LeCheminDuMessageDiagram },
  { name: "CroyanceVersQuestion", kind: "schema", course: "fondations", component: CroyanceVersQuestionDiagram },
  { name: "EchelleEngagement", kind: "schema", course: "fondations", component: EchelleEngagementDiagram },
  { name: "SousLeMotLaScene", kind: "schema", course: "fondations", component: SousLeMotLaSceneDiagram },
  { name: "DecisionHumaine", kind: "schema", course: "fondations", component: DecisionHumaineDiagram },
  { name: "QuatreQuestionsDeVente", kind: "schema", course: "fondations", component: QuatreQuestionsDeVenteDiagram },
  { name: "ObjectionQuestionCachee", kind: "schema", course: "fondations", component: ObjectionQuestionCacheeDiagram },
  { name: "CarteDuMessage", kind: "schema", course: "fondations", component: CarteDuMessageDiagram },
  { name: "UneIdeeUnePersonne", kind: "schema", course: "fondations", component: UneIdeeUnePersonneDiagram },
  { name: "TroisTempsAttention", kind: "schema", course: "fondations", component: TroisTempsAttentionDiagram },
  { name: "PubsQuiNeFontPasPub", kind: "schema", course: "fondations", component: PubsQuiNeFontPasPubDiagram },
  { name: "DeLideeALURL", kind: "schema", course: "fondations", component: DeLideeALURLDiagram },
  { name: "QuestionsAvantOutils", kind: "schema", course: "fondations", component: QuestionsAvantOutilsDiagram },
  { name: "ValiseDuContexte", kind: "schema", course: "fondations", component: ValiseDuContexteDiagram },
  { name: "QuiFaitQuoiIA", kind: "schema", course: "fondations", component: QuiFaitQuoiIADiagram },
  { name: "LandingGeneriqueContreMarque", kind: "maquette", course: "fondations", component: LandingGeneriqueContreMarqueMockup },
  { name: "BriefPhotoAnnote", kind: "maquette", course: "fondations", component: BriefPhotoAnnoteMockup },
  { name: "AnatomiePremierEcran", kind: "maquette", course: "fondations", component: AnatomiePremierEcranMockup },
  { name: "TrajetDeDecision", kind: "schema", course: "fondations", component: TrajetDeDecisionDiagram },
  { name: "DuDossierAuDomaine", kind: "schema", course: "fondations", component: DuDossierAuDomaineDiagram },
  { name: "OuvrirOuCloner", kind: "maquette", course: "fondations", component: OuvrirOuClonerMockup },
  { name: "DepotVersHebergeur", kind: "schema", course: "fondations", component: DepotVersHebergeurDiagram },
  { name: "RemiseDesCles", kind: "schema", course: "fondations", component: RemiseDesClesDiagram },
  { name: "CeQueTuPossedes", kind: "schema", course: "fondations", component: CeQueTuPossedesDiagram },
  { name: "PremierProjetVersMethode", kind: "schema", course: "fondations", component: PremierProjetVersMethodeDiagram },
  { name: "PremierWorkflowVisible", kind: "schema", course: "hermes", component: PremierWorkflowVisibleDiagram },
  { name: "TerminalInstallationHermes", kind: "maquette", course: "hermes", component: TerminalInstallationHermesMockup },
  { name: "PremierEssaiTerminal", kind: "maquette", course: "hermes", component: PremierEssaiTerminalMockup },
  { name: "FilmDuDernierDevis", kind: "schema", course: "hermes", component: FilmDuDernierDevisDiagram },
  { name: "SymptomeTroisCauses", kind: "schema", course: "hermes", component: SymptomeTroisCausesDiagram },
  { name: "DevisEnQuatreLots", kind: "schema", course: "hermes", component: DevisEnQuatreLotsDiagram },
  { name: "QuatreFichiersQuatreQuestions", kind: "schema", course: "hermes", component: QuatreFichiersQuatreQuestionsDiagram },
  { name: "SoulMdAnnote", kind: "maquette", course: "hermes", component: SoulMdAnnoteMockup },
  { name: "TelegramDevisAvecValidation", kind: "maquette", course: "hermes", component: TelegramDevisAvecValidationMockup },
  { name: "TicketQuatreEtats", kind: "schema", course: "hermes", component: TicketQuatreEtatsDiagram },
  { name: "TrousseauMinimal", kind: "schema", course: "hermes", component: TrousseauMinimalDiagram },
  { name: "MainAvantLeMondeExterieur", kind: "schema", course: "hermes", component: MainAvantLeMondeExterieurDiagram },
  { name: "FicheMissionRemplie", kind: "maquette", course: "hermes", component: FicheMissionRemplieMockup },
  { name: "QuatreCartesQuiCassent", kind: "schema", course: "hermes", component: QuatreCartesQuiCassentDiagram },
  { name: "DeuxCouloirsMemeTest", kind: "schema", course: "hermes", component: DeuxCouloirsMemeTestDiagram },
  { name: "ErreurVersNouveauTest", kind: "schema", course: "hermes", component: ErreurVersNouveauTestDiagram },
  { name: "ValiseClientBoiteMethode", kind: "schema", course: "hermes", component: ValiseClientBoiteMethodeDiagram },
  { name: "CinqTiroirsDuSavoir", kind: "schema", course: "hermes", component: CinqTiroirsDuSavoirDiagram },
  { name: "OffreCRMAvantApres", kind: "maquette", course: "hermes", component: OffreCRMAvantApresMockup },
  { name: "PreuveAuMemeNiveau", kind: "schema", course: "hermes", component: PreuveAuMemeNiveauDiagram },
  { name: "QuestionsQuiOuvrentUneRoute", kind: "schema", course: "hermes", component: QuestionsQuiOuvrentUneRouteDiagram },
  { name: "MessageVersFicheCRM", kind: "schema", course: "hermes", component: MessageVersFicheCRMDiagram },
  { name: "FederatedBrainDiagram", kind: "schema", course: "hermes", component: FederatedBrainDiagramV2 },
  { name: "DesaccordVisible", kind: "schema", course: "hermes", component: DesaccordVisibleDiagram },
  { name: "RelaisDuDossier", kind: "schema", course: "hermes", component: RelaisDuDossierDiagram },
  { name: "PasseportDuDossier", kind: "schema", course: "hermes", component: PasseportDuDossierDiagram },
  { name: "SourceEtCopiesDatees", kind: "schema", course: "hermes", component: SourceEtCopiesDateesDiagram },
  { name: "ValeurQuiChange", kind: "schema", course: "hermes", component: ValeurQuiChangeDiagram },
  { name: "SkillCommeDossierOuvert", kind: "schema", course: "hermes", component: SkillCommeDossierOuvertDiagram },
  { name: "DossierSkillReel", kind: "maquette", course: "hermes", component: DossierSkillReelMockup },
  { name: "LireAgirRelire", kind: "schema", course: "hermes", component: LireAgirRelireDiagram },
  { name: "ParcoursProspectComplet", kind: "schema", course: "hermes", component: ParcoursProspectCompletDiagram },
  { name: "WorkflowCrossPoleDiagram", kind: "schema", course: "hermes", component: WorkflowCrossPoleDiagramV2 },
  { name: "EscalierDesDroits", kind: "schema", course: "hermes", component: EscalierDesDroitsDiagram },
  { name: "TableauAvantApresPilote", kind: "maquette", course: "hermes", component: TableauAvantApresPiloteMockup },
  { name: "SortieDeSecours", kind: "schema", course: "hermes", component: SortieDeSecoursDiagram },
  { name: "ArborescencePiloteTerminal", kind: "maquette", course: "hermes", component: ArborescencePiloteTerminalMockup },
  { name: "PassationEnSixCartes", kind: "schema", course: "hermes", component: PassationEnSixCartesDiagram },
  { name: "CalendrierTachePlanifiee", kind: "maquette", course: "hermes", component: CalendrierTachePlanifieeMockup },
  { name: "TerminalCronEtHistorique", kind: "maquette", course: "hermes", component: TerminalCronEtHistoriqueMockup },
  { name: "VeillePlanifieeAvecFrein", kind: "schema", course: "hermes", component: VeillePlanifieeAvecFreinDiagram },
] as const;

const SCHEMA_REGISTRY = registry([
  ...READER_VISUAL_CATALOG
    .filter((entry) => entry.kind === "schema")
    .map((entry) => [entry.name, entry.component] as const),
]);

const MOCKUP_REGISTRY = registry([
  ...READER_VISUAL_CATALOG
    .filter((entry) => entry.kind === "maquette")
    .map((entry) => [entry.name, entry.component] as const),
]);

function resolveReaderVisual(kind: ReaderVisualKind, name: string): ReaderVisualComponent | undefined {
  const component = (kind === "schema" ? SCHEMA_REGISTRY : MOCKUP_REGISTRY).get(normalizeVisualName(name));
  if (!component && process.env.NODE_ENV !== "production") {
    console.warn(`[reader] ${kind} inconnu : ${name}`);
  }
  return component;
}

export function readerVisualElement(kind: ReaderVisualKind, name: string): ReactElement | null {
  const component = resolveReaderVisual(kind, name);
  return component ? createElement(component) : null;
}
