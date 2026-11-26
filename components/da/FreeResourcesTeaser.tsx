import Image from "next/image";
import Link from "next/link";
import { ResourcePreview } from "@/components/ressources/ResourcePreview";
import { FREE_RESOURCES } from "@/lib/freeResources";
import { ToolLogo } from "@/components/ToolLogo";
import { DaIcon } from "./DaIcon";

/** Chaîne YouTube de Samuel (identifiant de chaîne stable, même si le pseudo change). */
const YOUTUBE_CHAINE = "https://www.youtube.com/channel/UCshSWqv8V_H0w2N4Jq9WpmA";

/**
 * Section de l'accueil placée après les prix : la porte gratuite pour qui hésite (ressources, puis la chaîne YouTube pour les débutants).
 * Le catalogue grandit : ici, les cartes viennent de lib/freeResources.ts.
 */
export function FreeResourcesTeaser({ loggedIn }: { loggedIn: boolean }) {
  return (
    <section className="sec" id="ressources" aria-labelledby="ressources-titre">
      <div className="wrap">
        <div className="sec__tete">
          <h2 className="t-1 t-1--serre" id="ressources-titre">Pas encore prêt&nbsp;?<br /> <span className="mot">Commence gratuitement.</span></h2>
          <p className="t-lede">Des skills à télécharger avec un compte gratuit, et des vidéos complètes sur YouTube.</p>
        </div>
        <ul className="rt-cartes">
          {FREE_RESOURCES.map((resource) => (
            <li key={resource.slug}>
              <Link className="rt-carte" href={`/ressources?r=${resource.slug}`}>
                <span className="rt-vis"><ResourcePreview resource={resource} compact /></span>
                <span className="rt-corps">
                  <h3 className="t-3">{resource.title}</h3>
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link className="rt-carte rt-carte--plus" href="/ressources">
              <Image className="rt-objet" src="/da/objets/nouveaute.png" alt="" width={256} height={256} />
              <h3 className="t-3">Tout le catalogue</h3>
              <span className="t-meta">{loggedIn ? "Ouvrir les ressources" : "Voir les ressources"}</span>
            </Link>
          </li>
        </ul>
        <a className="pq__debut" href={YOUTUBE_CHAINE} target="_blank" rel="noopener noreferrer">
          <span className="pq__debut-logo"><ToolLogo name="YouTube" size={96} /></span>
          <span className="pq__debut-txt">
            <b>Tu débutes en business&nbsp;?</b>
            <span>Les bases sont sur ma chaîne YouTube, gratuitement.</span>
          </span>
          <DaIcon name="external" />
        </a>
      </div>
    </section>
  );
}
