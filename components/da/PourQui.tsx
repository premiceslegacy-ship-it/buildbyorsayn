import { ToolLogo } from "@/components/ToolLogo";
import { DaIcon } from "./DaIcon";

/**
 * Section « Pour qui » de l'accueil : un schéma par profil, presque pas de texte.
 * Les gens parcourent : on montre le passage (outils vers un client, métier vers un skill vers l'IA)
 * avec des logos qu'ils connaissent, puis trois mots par étape. Tout le visuel est décoratif.
 */

const OUTILS = [
  { nom: "ChatGPT", x: 13, y: 22 },
  { nom: "Claude", x: 9, y: 58 },
  { nom: "Cursor", x: 28, y: 76 },
  { nom: "n8n", x: 33, y: 42 },
  { nom: "Lovable", x: 37, y: 13 },
  { nom: "Make", x: 12, y: 84 },
] as const;


function Etapes({ items }: { items: readonly string[] }) {
  return (
    <ol className="pq__etapes">
      {items.map((item, i) => (
        <li key={item}><b>{i + 1}</b>{item}</li>
      ))}
    </ol>
  );
}

/** Profil 1 : ses outils convergent vers le moment qui compte, un client qui dit oui (exemple fictif). */
function SchemaPrestataire() {
  return (
    <div className="pq__vis pq__vis--outils" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="pqg1" x1="0" x2="1">
            <stop offset="0" stopColor="rgba(241,245,242,.18)" />
            <stop offset="1" stopColor="#22d96e" />
          </linearGradient>
        </defs>
        {OUTILS.map((o) => (
          <path key={o.nom} d={`M${o.x} ${o.y} C ${o.x + 16} ${o.y}, 44 50, 54 50`} />
        ))}
      </svg>
      {OUTILS.map((o) => (
        <span key={o.nom} className="pq__logo" style={{ left: `${o.x}%`, top: `${o.y}%` }}>
          <ToolLogo name={o.nom} size={96} />
        </span>
      ))}
      <div className="mail-bloc">
        <span className="mail__ok"><DaIcon name="check" />Devis accepté</span>
      <div className="mail">
        <div className="mail__barre">
          <ToolLogo name="Gmail" size={40} />
          <span>Boîte de réception</span>
          <em>09:12</em>
        </div>
        <div className="mail__de">
          <span className="mail__av">AD</span>
          <span><b>Agence Dumas Immobilier</b><small>Re&nbsp;: ta proposition</small></span>
        </div>
        <p className="mail__corps">C&apos;est validé pour les relances automatiques des demandes. Tu peux démarrer lundi&nbsp;?</p>
        <div className="mail__rep"><span>Répondre</span><span>Super, lundi 9h&nbsp;!</span></div>
      </div>
      </div>
    </div>
  );
}

/** Profil 2 : son métier écrit en skill, puis appliqué par l'IA dans Claude Code (exemple fictif). */
function SchemaSpecialiste() {
  return (
    <div className="pq__vis pq__vis--metier" aria-hidden="true">
      <div className="cc">
        <div className="cc__barre">
          <span className="cc__points"><i /><i /><i /></span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-logos/claude-code.svg" alt="" width={14} height={14} />
          <span>mon-metier · Claude Code</span>
        </div>
        <div className="cc__fichier">
          <span className="cc__onglet"><DaIcon name="skill" />skills/brief-recrutement/SKILL.md</span>
          <pre>
            <b># Rédiger un brief de poste</b>{"\n"}
            <u>Quand</u> : un client ouvre un recrutement{"\n"}
            1. Partir des 3 missions réelles du poste{"\n"}
            2. Lister ce qui n&apos;est pas négociable{"\n"}
            3. Toujours une fourchette de salaire
          </pre>
        </div>
        <div className="cc__term">
          <p><span className="cc__pr">&gt;</span> fais le brief du poste commercial chez Dumas</p>
          <p><span className="cc__pt">⏺</span> Skill <b>brief-recrutement</b> chargé</p>
          <p><span className="cc__ok">✓</span> Brief prêt : 3 missions, 4 critères, fourchette</p>
        </div>
      </div>
    </div>
  );
}

export function PourQui() {
  return (
    <section className="sec" id="pour-qui" aria-labelledby="pour-qui-titre">
      <div className="wrap">
        <div className="sec__tete">
          <h2 className="t-1" id="pour-qui-titre">Tu te reconnais&nbsp;? <span className="mot">Voilà ce que tu en fais.</span></h2>
        </div>

        <div className="pq">
          <article className="pq__carte" aria-labelledby="pq-prestataire">
            <SchemaPrestataire />
            <div className="pq__txt">
              <h3 className="t-2" id="pq-prestataire">Tu as les outils, pas encore de&nbsp;client.</h3>
              <Etapes items={["Choisir qui servir", "Construire l'offre", "Vendre et livrer"]} />
              <a className="pq__cta" href="#prix">C&apos;est moi, je veux l&apos;offre <DaIcon name="arrow" /></a>
            </div>
          </article>

          <article className="pq__carte" aria-labelledby="pq-specialiste">
            <SchemaSpecialiste />
            <div className="pq__txt">
              <h3 className="t-2" id="pq-specialiste">Tu as un métier que ton IA peut&nbsp;appliquer.</h3>
              <Etapes items={["Écrire ta méthode", "L'appliquer avec l'IA", "La vendre en service"]} />
              <a className="pq__cta" href="#prix">C&apos;est moi, je veux l&apos;offre <DaIcon name="arrow" /></a>
            </div>
          </article>

        </div>
      </div>
    </section>
  );
}
