import Image from "next/image";
import Link from "next/link";
import { DaIcon } from "@/components/da/DaIcon";
import type { ContinueItem } from "@/lib/dashboard/today";
import { isRemoteImage } from "@/lib/media/imageSource";
import { firstParcoursChapter, type ParcoursStage } from "@/lib/parcours";

export function NextChapter({ stages, lead }: { stages: ParcoursStage[]; lead?: ContinueItem }) {
  const fallback = firstParcoursChapter(stages);
  const stage = stages.find((item) => item.state === "here") ?? fallback?.stage;
  if (!stage) return null;
  const href = lead?.href ?? (stage.state === "locked" ? stage.href : fallback?.chapter.href);
  const title = lead?.title ?? fallback?.chapter.title;
  if (!href || !title) return null;
  const image = lead?.image || stage.image;
  const action = lead ? (lead.kind === "suivre" ? "Continuer" : "Reprendre") : stage.action;
  return <section className="cont" aria-label="À faire maintenant">
    <Link className="cont__img" href={href} aria-label={`${action} : ${title}`}><Image src={image} alt="" width={1200} height={675} priority unoptimized={isRemoteImage(image)} /></Link>
    <div className="cont__b">
      <p className="cont__bloc"><span className="cont__n" aria-hidden="true">{stage.number}</span><span className="cont__bt"><small>À faire maintenant</small>{stage.title}</span></p>
      <h2 className="cont__t">{title}</h2>
      <p className="cont__s">{lead?.meta ?? stage.result}</p>
      {lead?.kind === "reprendre" && lead.progress !== null ? <span className="pbar cont__bar" role="img" aria-label={`Avancement : ${Math.round(lead.progress * 100)} %`}><i style={{ width: `${Math.max(3, Math.round(lead.progress * 100))}%` }} /></span> : null}
      <Link className="btn btn--p btn--xl" href={href}><DaIcon name="play" />{action}</Link>
    </div>
  </section>;
}
