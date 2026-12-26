import type { Metadata } from "next";
import Image from "next/image";
import { DaRoot } from "@/components/da/DaRoot";
import { NavBar } from "@/components/NavBar";
import { ParcoursTimeline } from "@/components/dashboard/ParcoursTimeline";
import { requirePageAccess } from "@/lib/auth/paidPageAccess.server";
import { loadTodayProgress } from "@/lib/dashboard/today.server";
import { buildParcours } from "@/lib/parcours";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Programme | BUILD", description: "Le parcours BUILD, de la première méthode à la délégation." };

export default async function ProgrammePage() {
  const identity = await requirePageAccess("authenticated", "/programme");
  const { continueItems, progressByCard, completed } = await loadTodayProgress(identity.user.id, identity.tier);
  const stages = buildParcours(identity.tier, progressByCard, continueItems[0], completed);

  return <DaRoot className="da-app has-tabbar">
    <NavBar {...identity} userId={identity.user.id} />
    <main>
      <header className="hero--app"><div className="hero__in"><h1 className="t-1">Le programme</h1></div></header>
      <ParcoursTimeline stages={stages} userId={identity.user.id} />
      <footer className="foot"><Image src="/da/logo-sombre.svg" alt="BUILD" width={96} height={24} /></footer>
    </main>
  </DaRoot>;
}
