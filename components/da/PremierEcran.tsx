"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { COFFRE_PRICE, FONDATIONS_PRICE } from "@/lib/pricing";
import { getFreeChapter, type FreeChapter } from "@/app/actions/freeChapter";

const chargerLecteur = () => import("@mux/mux-player-react");
const Lecteur = dynamic(chargerLecteur, { ssr: false });

type Etat =
  | { nom: "affiche" | "attend" | "refus" }
  | { nom: "lit" | "fini"; chapitre: Extract<FreeChapter, { ok: true }> };

/**
 * Premier écran de l'accueil : la promesse, puis le bloc 1 lui-même. Le lecteur ne se charge qu'au clic,
 * la page reste légère. L'extrait s'arrête côté serveur (voir app/actions/freeChapter.ts).
 */
export function PremierEcran({ loggedIn }: { loggedIn: boolean }) {
  const [etat, setEtat] = useState<Etat>({ nom: "affiche" });

  const lance = async () => {
    if (etat.nom === "attend" || etat.nom === "lit") return;
    setEtat({ nom: "attend" });
    try {
      const [chapitre] = await Promise.all([getFreeChapter(), chargerLecteur()]);
      setEtat(chapitre.ok ? { nom: "lit", chapitre } : { nom: "refus" });
    } catch {
      setEtat({ nom: "refus" });
    }
  };
  const ouvert = etat.nom === "lit" || etat.nom === "fini";

  return (
    <section className="pe" id="premier-ecran">
      <div className="pe__mots">
        <h1>Fais payer ce que tu <em>sais déjà faire.</em></h1>
        <p className="t-lede">Tu as un métier, ou des outils et pas de client. BUILD t&apos;apprend à en faire un service avec l&apos;IA, que des entreprises achètent.</p>
        <div className="pe__acte">
          {loggedIn ? <Link className="btn btn--p" href="/dashboard">Ouvrir mon espace</Link> : <>
            <button className="btn btn--p" type="button" onClick={() => void lance()}>Regarder le premier chapitre</button>
            <small>45 secondes, sans compte ni carte.</small>
          </>}
        </div>
        <a className="pe__prix" href="#prix">Ensuite {FONDATIONS_PRICE}&nbsp;€ ou {COFFRE_PRICE}&nbsp;€, une seule fois</a>
      </div>

      <div className="pe__bloc">
        {ouvert ? (
          <div className="pe__cadre" data-testid="premier-chapitre">
            <Lecteur
              playbackId={etat.chapitre.playbackId}
              tokens={etat.chapitre.tokens}
              streamType="on-demand"
              poster="/da/mini/b1.jpg"
              autoPlay
              disableCookies
              metadata={{ video_id: "bloc-1-premier-chapitre", video_title: "Bloc 1, premier chapitre" }}
              onEnded={() => setEtat({ nom: "fini", chapitre: etat.chapitre })}
              onError={() => setEtat({ nom: "refus" })}
            />
            {etat.nom === "fini" ? (
              <div className="pe__fin" role="status">
                <p>La suite est dans les Fondations.</p>
                <div>
                  <a className="btn btn--p" href="#prix">Voir les offres</a>
                  <button className="btn btn--g" type="button" onClick={() => void lance()}>Revoir</button>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <button className={`pe__cadre${etat.nom === "attend" ? " pe__attend" : ""}`} type="button" onClick={() => void lance()} aria-label="Regarder le premier chapitre du bloc 1" aria-busy={etat.nom === "attend"}>
            <Image src="/da/mini/b1.jpg" alt="Samuel, la main levée, devant les mots « arrête de vendre l'IA »" width={1280} height={720} sizes="(min-width: 901px) 52vw, 100vw" priority />
            <span className="pe__lance"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4.2v15.6a1.2 1.2 0 0 0 1.8 1l13-7.8a1.2 1.2 0 0 0 0-2l-13-7.8a1.2 1.2 0 0 0-1.8 1z" /></svg></span>
          </button>
        )}
        <ol className="pe__suite" aria-label="Premiers chapitres du bloc 1">
          <li>Ce qui change dans BUILD</li>
          <li>Choisir sa ligne</li>
          <li>Le décalage avec l&apos;IA</li>
        </ol>
        <p className="pe__par"><b>Samuel Mbeboura</b>, qui dirige l&apos;agence IA Orsayn</p>
        {etat.nom === "refus" ? <p className="pe__par" role="alert">La vidéo ne se charge pas. Touche l&apos;image pour réessayer.</p> : null}
      </div>
    </section>
  );
}
