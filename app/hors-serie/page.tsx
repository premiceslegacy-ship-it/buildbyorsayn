import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBlocVideos } from "@/lib/blocData.server";
import { NavBar } from "@/components/NavBar";
import { DaRoot } from "@/components/da/DaRoot";
import { ReaderView } from "@/components/reader/ReaderView";
import { parseReaderMode } from "@/components/reader/readerModel";
import { ProtocolVideo } from "@/components/protocole/ProtocolVideo";
import { normalizeProfileTier } from "@/lib/mcpAccess";
import { HORS_SERIE_THEME } from "@/lib/themes";

export const metadata = {
  title: `${HORS_SERIE_THEME.titre} | BUILD`,
  description: HORS_SERIE_THEME.description,
};

const INTRODUCTION = `${HORS_SERIE_THEME.description}\n\nPas de technique ici : juste ce qui fait tenir le reste.`;

/** Section à part, hors des sept blocs : accessible à tous les membres, quel que soit leur niveau. */
export default async function HorsSeriePage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const query = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase.from("profiles").select("tier").eq("id", user.id).single();
  const userTier = normalizeProfileTier(profile?.tier ?? null);
  if (userTier !== "beginner" && userTier !== "full") redirect("/checkout");

  const result = await getBlocVideos("hors-serie", userTier);
  const videos = result.state === "ready" ? result.videos : [];

  const email = user.email ?? "";
  const displayName =
    (user.user_metadata?.first_name as string) ||
    (user.user_metadata?.full_name as string)?.split(" ")[0] ||
    email.split("@")[0];

  return <DaRoot className="da-app has-tabbar">
    <NavBar
      tier={userTier}
      userId={user.id}
      assistant={false}
      isAdmin={user.app_metadata?.role === "admin"}
      displayName={displayName}
      displayEmail={email}
      initials={displayName.substring(0, 2).toUpperCase()}
    />
    <ReaderView
      title={HORS_SERIE_THEME.titre}
      toolbarTitle={HORS_SERIE_THEME.titre}
      backLabel="Programme"
      backHref="/programme"
      initialMode={parseReaderMode(query.mode) ?? "video"}
      tier={userTier}
      userId={user.id}
      sections={[{
        id: "hors-serie-fondations",
        number: "01",
        title: HORS_SERIE_THEME.sousTitre,
        summary: HORS_SERIE_THEME.description,
        markdown: INTRODUCTION,
        video: result.state === "ready"
          ? <ProtocolVideo videos={videos} heading={HORS_SERIE_THEME.titre} testId="hors-serie-videos" />
          : result.state === "unavailable"
            ? <p role="status">La vidéo est momentanément indisponible.</p>
            : <p role="status">La vidéo arrive bientôt.</p>,
      }]}
      copyMarkdown={INTRODUCTION}
      videoIntroductionMarkdown={INTRODUCTION}
      thumbnailSrc="/da/mini/hors-serie.jpg"
    />
  </DaRoot>;
}
