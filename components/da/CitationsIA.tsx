import type { CSSProperties } from "react";
import Image from "next/image";

/**
 * Premier écran, sous le titre : ce que disent publiquement ceux qui construisent l'IA.
 * Citations vérifiées (source primaire ou plusieurs sources concordantes), traduites fidèlement, datées.
 * Portraits : Wikimedia Commons, licences et auteurs dans les mentions légales (section « Crédits photos »).
 * Ces personnes ne sont pas liées à BUILD : la section montre l'époque, pas une recommandation.
 */
const CITATIONS = [
  {
    id: "musk",
    nom: "Elon Musk",
    role: "PDG de Tesla et SpaceX",
    photo: "/da/citations/musk.jpg",
    logo: "/brand-logos/x.svg",
    citation: "Nous sommes entrés dans la Singularité.",
    original: "We have entered the Singularity.",
    support: "Post sur X",
    date: "4 janv. 2026",
    an: "2026",
    source: "https://x.com/elonmusk",
  },
  {
    id: "zuckerberg",
    nom: "Mark Zuckerberg",
    role: "PDG de Meta",
    photo: "/da/citations/zuckerberg.jpg",
    logo: "/brand-logos/meta.svg",
    citation: "Développer une superintelligence est désormais en vue.",
    original: "Developing superintelligence is now in sight.",
    support: "Lettre publique",
    date: "30 juil. 2025",
    an: "2025",
    source: "https://www.meta.com/superintelligence/",
  },
  {
    id: "altman",
    nom: "Sam Altman",
    role: "PDG d'OpenAI",
    photo: "/da/citations/altman.jpg",
    logo: "/brand-logos/openai.svg",
    citation: "Nous avons passé l'horizon des événements. Le décollage a commencé.",
    original: "We are past the event horizon; the takeoff has started.",
    support: "Billet de blog",
    date: "10 juin 2025",
    an: "2025",
    source: "https://blog.samaltman.com/the-gentle-singularity",
  },
  {
    id: "amodei",
    nom: "Dario Amodei",
    role: "PDG d'Anthropic",
    photo: "/da/citations/amodei.jpg",
    logo: "/brand-logos/anthropic.svg",
    citation: "Un pays de génies dans un datacenter.",
    original: "A country of geniuses in a datacenter.",
    support: "Essai",
    date: "oct. 2024",
    an: "2024",
    source: "https://darioamodei.com/machines-of-loving-grace",
  },
] as const;

export function CitationsIA() {
  return (
    <figure className="cit" aria-label="Ce qu'en disent ceux qui construisent l'IA">
      <ul className="cit__grille">
        {CITATIONS.map((c) => (
          <li key={c.id} className="cit__carte" style={{ "--flou": `url(/da/citations/flou-${c.id}.jpg)` } as CSSProperties}>
            <div className="cit__photo">
              <Image src={c.photo} alt={c.nom} width={480} height={600} sizes="(min-width: 1100px) 270px, (min-width: 640px) 45vw, 78vw" />
              <span className="cit__logo" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.logo} alt="" width={20} height={20} />
              </span>
            </div>
            <blockquote className="cit__texte" cite={c.source} lang="fr" title={c.original}>
              <p>{c.citation}</p>
            </blockquote>
            <p className="cit__qui"><b>{c.nom}</b><span>{c.role}</span></p>
          </li>
        ))}
      </ul>
      <ol className="cit__frise" aria-hidden="true">
        {[...CITATIONS].reverse().map((c) => (
          <li key={c.id}><i /><span>{c.date}</span></li>
        ))}
        <li className="cit__toi">
          <i>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/da/logo-sombre.svg" alt="" width={52} height={15} />
          </i>
          <span>Et toi&nbsp;?</span>
        </li>
      </ol>
    </figure>
  );
}
