import type { CSSProperties } from "react";
import Image from "next/image";

/**
 * Mot du titre qui se change en objet, puis redevient mot, en boucle (CSS seul, voir landing.css).
 * Le mot reste dans le DOM pour les lecteurs d'écran et le référencement ; l'objet est décoratif.
 * `objet` (en em) est la taille de l'objet. `feutre` entoure le mot d'un trait de feutre tracé à la main ; le trait s'efface pendant que l'objet est là.
 * `largeur` (en em) est la largeur du mot : la boîte se resserre sur l'objet puis revient, pour que l'objet colle au texte et que le point suive.
 * `decale` lance le cycle à mi-course, pour que les deux mots du titre ne changent jamais en même temps.
 */
export function MotAnime({ mot, src, largeur, objet = 1.3, feutre = false, decale = false, degrade = false }: { mot: string; src: string; largeur: number; objet?: number; feutre?: boolean; decale?: boolean; degrade?: boolean }) {
  return (
    <span className={`ma${decale ? " ma--decale" : ""}`} style={{ "--w": `${largeur}em`, "--o": `${objet}em` } as CSSProperties}>
      <span className={`ma__mot${degrade ? " mot" : ""}`}>{mot}</span>
      <span className="ma__obj" aria-hidden="true">
        <Image src={src} alt="" width={320} height={320} sizes="(min-width: 900px) 120px, 64px" loading="eager" />
      </span>
      {feutre ? (
        <svg className="ma__feutre" viewBox="0 0 220 100" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength={1} d="M48 14 C 100 2, 178 6, 206 30 C 228 52, 206 86, 146 95 C 86 103, 16 90, 8 60 C 2 32, 52 10, 118 8 C 146 7, 166 10, 182 15" />
        </svg>
      ) : null}
    </span>
  );
}
