import { notFound } from "next/navigation";
import { DaRoot } from "@/components/da/DaRoot";
import { NavBar } from "@/components/NavBar";
import { NextChapter } from "@/components/dashboard/NextChapter";
import { ParcoursTimeline } from "@/components/dashboard/ParcoursTimeline";
import { BlocOverview } from "@/components/reader/BlocOverview";
import { projectBlocForTier } from "@/lib/blocAccess";
import { buildContinueRail } from "@/lib/dashboard/today";
import { BLOCS_DATA } from "@/lib/mockData";
import { buildParcours } from "@/lib/parcours";
import { COFFRE_LABEL, COFFRE_PRICE, formatEuro } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type Query = { tier?: string; vue?: string; etat?: string; bloc?: string };

export default async function DevParcoursPage({ searchParams }: { searchParams: Promise<Query> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { tier = "full", vue = "dashboard", etat = "encours", bloc = "1" } = await searchParams;
  if (!["free", "beginner", "full"].includes(tier)) notFound();
  const userId = `dev-parcours-${tier}`;
  const started = tier !== "free" && etat !== "debut";
  const completed = new Set(started ? ["b1-s0"] : []);
  const progress: Record<string, number> = started ? { "fondations-1": 100, "fondations-2": 100, "bloc-1": 17 } : {};
  const [lead] = buildContinueRail(started ? [{ section_id: "texte:bloc:b1-s1", position_seconds: 420, completed: false, updated_at: "2026-01-01" }] : [], tier, completed, new Map());
  const stages = buildParcours(tier, progress, lead, completed);
  const source = BLOCS_DATA.find(({ id }) => id === bloc);
  if (!source) notFound();
  return <DaRoot className="da-app has-tabbar">
    <NavBar tier={tier} displayName="Aperçu" displayEmail="dev@localhost" initials="DV" userId={userId} />
    {vue === "bloc" ? <BlocOverview blocId={source.id} title={source.titre} displayNumber={source.displayNumber}
      sections={projectBlocForTier(source, tier).sections} previewSections={source.sections.map(({ id, title }) => ({ id, title }))}
      totalSections={source.sections.length} completedIds={[...completed]} videos={[]} checkoutHref="/checkout"
      checkoutLabel={COFFRE_LABEL} checkoutPrice={formatEuro(COFFRE_PRICE)} /> : <main>
      {vue === "programme" ? <header className="hero--app"><div className="hero__in"><h1 className="t-1">Le programme</h1></div></header> : <>
        <h1 className="sr">Aujourd’hui</h1><NextChapter stages={stages} lead={lead} />
      </>}
      <ParcoursTimeline stages={stages} userId={userId} />
    </main>}
  </DaRoot>;
}
