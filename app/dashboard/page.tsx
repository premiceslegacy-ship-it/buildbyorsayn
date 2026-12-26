import Image from "next/image";
import { NextChapter } from "@/components/dashboard/NextChapter";
import Link from "next/link";
import { DaIcon } from "@/components/da/DaIcon";
import { DaRoot } from "@/components/da/DaRoot";
import { ParcoursTimeline } from "@/components/dashboard/ParcoursTimeline";
import { SkillsRow } from "@/components/da/SkillsRow";
import { NavBar } from "@/components/NavBar";
import { requirePageAccess } from "@/lib/auth/paidPageAccess.server";
import { loadTodayProgress } from "@/lib/dashboard/today.server";
import { loadMemberNouveautesFeed } from "@/lib/nouveautes/loadMemberFeed.server";
import { formatVideoDate } from "@/lib/nouveautes/videos";
import { buildParcours } from "@/lib/parcours";
import { SKILLS_CATALOG } from "@/lib/skillsCatalog";

/* eslint-disable @next/next/no-img-element */

export const dynamic = "force-dynamic";
export const metadata = { title: "Aujourd'hui | BUILD", robots: { index: false, follow: false } };

export default async function DashboardPage() {
  const identity = await requirePageAccess("authenticated", "/dashboard");
  const [{ continueItems, progressByCard, completed }, feed] = await Promise.all([loadTodayProgress(identity.user.id, identity.tier), loadMemberNouveautesFeed()]);
  const lead = continueItems[0];
  const parcours = buildParcours(identity.tier, progressByCard, lead, completed);

  return <DaRoot className="da-app has-tabbar">
    <NavBar {...identity} userId={identity.user.id} />
    <main>
      <h1 className="sr">Aujourd’hui</h1>
      <NextChapter stages={parcours} lead={lead} />
      <ParcoursTimeline stages={parcours} userId={identity.user.id} />
      <SkillsRow skills={SKILLS_CATALOG} />
      <section className="row" id="nouveautes"><div className="row__h"><div className="row__ht"><h2 className="t-h2">Nouveautés</h2><p className="row__d">Les dernières publications sur YouTube et dans BUILD.</p></div><Link className="btn btn--l" href="/nouveautes">Tout voir <DaIcon name="chevron" /></Link></div><div className="row__v"><ul className="row__l">{feed.items.slice(0, 5).map((item) => <li key={item.id}>{item.href ? <a className="card" href={item.href} {...(item.source === "youtube" ? { target: "_blank", rel: "noopener" } : {})}><span className="card__in"><span className="card__img"><img src={item.thumbnail} alt="" loading="lazy" /></span><span className="card__cap"><span className="card__txt"><span className="card__t">{item.title}</span><span className="card__m">{item.source === "youtube" ? "YouTube" : item.blocLabel ?? "Sur BUILD"}, {formatVideoDate(item.publishedAt)}</span></span></span></span></a> : <div className="card"><span className="card__in"><span className="card__img"><img src={item.thumbnail} alt="" loading="lazy" /></span><span className="card__cap"><span className="card__txt"><span className="card__t">{item.title}</span><span className="card__m">{item.blocLabel ?? "Sur BUILD"}, {formatVideoDate(item.publishedAt)}</span></span></span></span></div>}</li>)}</ul>{feed.status === "error" ? <p className="row__h row__d" role="alert">Les nouveautés ne peuvent pas être chargées. Réessaie plus tard.</p> : feed.status === "empty" ? <p className="row__h row__d">Aucune nouveauté disponible pour le moment.</p> : null}</div></section>
      <footer className="foot"><Image src="/da/logo-sombre.svg" alt="BUILD" width={96} height={24} /></footer>
    </main>
  </DaRoot>;
}
