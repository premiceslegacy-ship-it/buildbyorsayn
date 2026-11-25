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

const IA = [{ nom: "Claude Code" }, { nom: "ChatGPT" }, { nom: "Hermes Agent" }] as const;

function Etapes({ items }: { items: readonly string[] }) {
  return (
    <ol className="pq__etapes">
      {items.map((item, i) => (
        <li key={item}><b>{i + 1}</b>{item}</li>
      ))}
    </ol>
  );
}

/** Profil 1 : plein d'outils éparpillés qui convergent vers une seule offre, pour un seul type de client. */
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
          <path key={o.nom} d={`M${o.x} ${o.y} C ${o.x + 18} ${o.y}, 52 50, 66 50`} />
        ))}
      </svg>
      {OUTILS.map((o) => (
        <span key={o.nom} className="pq__logo" style={{ left: `${o.x}%`, top: `${o.y}%` }}>
          <ToolLogo name={o.nom} size={96} />
        </span>
      ))}
      <div className="pq__pile"><i /><i /></div>
      <div className="pq__offre ui">
        <span className="ui__pill"><b />Ton offre</span>
        <dl>
          <div><dt>Client</dt><dd>Agences immo</dd></div>
          <div><dt>Problème</dt><dd>Demandes perdues</dd></div>
          <div><dt>Livré avec</dt><dd className="pq__mini"><ToolLogo name="Claude" size={40} /><ToolLogo name="n8n" size={40} /></dd></div>
        </dl>
      </div>
    </div>
  );
}

/** Profil 2 : de ton métier à ton IA, comme un transfert. Le skill est le pont entre les deux. */
function SchemaSpecialiste() {
  return (
    <div className="pq__vis pq__vis--metier" aria-hidden="true">
      <div className="pq__flux">
        <div className="pq__noeud ui">
          <span className="pq__rond"><DaIcon name="user" /></span>
          <span><small>De</small><b>Ton métier</b></span>
        </div>
        <div className="pq__pont"><span className="pq__rond pq__rond--em"><DaIcon name="skill" /></span><i>skill</i></div>
        <div className="pq__noeud ui">
          <span className="pq__logos">
            {IA.map((o) => <ToolLogo key={o.nom} name={o.nom} size={64} />)}
          </span>
          <span><small>Vers</small><b>Ton IA</b></span>
        </div>
        <span className="ui__pill pq__ok"><DaIcon name="check" />Appliqué à chaque tâche</span>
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
