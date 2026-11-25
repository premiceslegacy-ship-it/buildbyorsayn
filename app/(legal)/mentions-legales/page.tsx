import Link from "next/link";
import { ContactLink, IdentityTable, LegalPage, type LegalSection } from "@/components/da/LegalPage";
import { legalMetadata } from "@/lib/legal/documents";
import { getLegalEntity } from "@/lib/legal/entity";
import { getProcessor } from "@/lib/legal/processors";

export const metadata = legalMetadata("/mentions-legales");

export default function MentionsLegalesPage() {
  const entity = getLegalEntity();
  const vercel = getProcessor("vercel");
  const supabase = getProcessor("supabase");
  const mux = getProcessor("mux");
  const stripe = getProcessor("stripe");

  const sections: LegalSection[] = [
    {
      id: "editeur",
      title: "Qui édite BUILD",
      children: (
        <>
          <p>Le site BUILD est édité par un entrepreneur individuel.</p>
          <IdentityTable entity={entity} />
          <p>Le directeur de la publication est {entity.director}.</p>
        </>
      ),
    },
    {
      id: "hebergement",
      title: "Qui héberge le site",
      children: (
        <>
          <table>
            <tbody>
              <tr><th scope="row">Hébergeur du site</th><td>{vercel.company}{vercel.address ? `, ${vercel.address}` : ""}</td></tr>
              <tr><th scope="row">Comptes, base de données et fichiers</th><td>{supabase.company}{supabase.dataLocation ? `, données stockées en ${supabase.dataLocation}` : ""}</td></tr>
              <tr><th scope="row">Diffusion des vidéos</th><td>{mux.company}</td></tr>
              <tr><th scope="row">Paiement</th><td>{stripe.company}</td></tr>
            </tbody>
          </table>
          <p>Ce que ces prestataires font avec tes données est expliqué dans la <Link href="/confidentialite">politique de confidentialité</Link>.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Nous contacter",
      children: (
        <>
          <p>Pour toute question, réclamation ou demande sur tes données, écris à <ContactLink entity={entity} />.</p>
          <p>Pour signaler un contenu que tu juges illicite sur BUILD, écris à la même adresse en indiquant la page concernée et ce qui pose problème.</p>
        </>
      ),
    },
    {
      id: "propriete",
      title: "Propriété intellectuelle",
      children: (
        <>
          <p>Les vidéos, textes, images, skills, logos et marques de BUILD sont protégés par le droit d&apos;auteur et le droit des marques. Aucune reproduction ni réutilisation n&apos;est permise sans accord écrit, en dehors de ce que permettent les <Link href="/cgv">conditions générales de vente</Link> et la loi.</p>
          <p>Les noms et logos d&apos;outils tiers que tu vois sur le site appartiennent à leurs propriétaires. Les afficher ne veut pas dire que ces sociétés sont partenaires de BUILD.</p>
        </>
      ),
    },
    {
      id: "credits-photos",
      title: "Crédits photos",
      children: (
        <>
          <p>Les portraits de la page d&apos;accueil accompagnent des citations publiques. Ils viennent de Wikimedia Commons et sont réutilisés selon leur licence, recadrés et réduits :</p>
          <ul className="tiret">
            <li>Elon Musk : photo de Gage Skidmore (2025), licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</a>.</li>
            <li>Mark Zuckerberg : photo de la Maison-Blanche (2026), domaine public.</li>
            <li>Sam Altman : photo du cabinet du Premier ministre du Japon (2025), licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</li>
            <li>Dario Amodei : photo de TechCrunch (2023), licence <a href="https://creativecommons.org/licenses/by/2.0/deed.fr">CC BY 2.0</a>.</li>
          </ul>
          <p>Ces personnes ne sont pas liées à BUILD et n&apos;en font pas la promotion.</p>
        </>
      ),
    },
    {
      id: "liens",
      title: "Liens vers d'autres sites",
      children: (
        <p>BUILD renvoie parfois vers des sites qui ne sont pas les siens. Nous ne contrôlons pas leur contenu et ne répondons pas de ce qu&apos;ils publient. Nous faisons le maximum pour que les informations de BUILD soient justes ; si tu vois une erreur, dis-le-nous.</p>
      ),
    },
    {
      id: "donnees",
      title: "Données personnelles et cookies",
      children: (
        <p>Les données que BUILD collecte et les droits que tu as dessus sont décrits dans la <Link href="/confidentialite">politique de confidentialité</Link>. Ce que BUILD enregistre dans ton navigateur est décrit sur la page <Link href="/cookies">Cookies</Link>.</p>
      ),
    },
  ];

  return (
    <LegalPage
      href="/mentions-legales"
      intro="Les informations que la loi demande d'afficher sur un site : qui édite BUILD, qui l'héberge, comment nous joindre."
      sections={sections}
    />
  );
}
