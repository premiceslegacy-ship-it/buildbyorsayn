import { notFound } from "next/navigation";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { BLOCS_DATA } from "@/lib/mockData";

export const dynamic = "force-dynamic";

export default function AssistantPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const chapter = BLOCS_DATA[0]?.sections[0];
  return (
    <main
      aria-label="Aperçu local de l'assistant BUILD"
      style={{ minHeight: "100svh", background: "#0b110e", color: "#f2f6f3", padding: "48px clamp(20px, 6vw, 88px)", fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <section style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ color: "#b6c1ba", fontSize: 13 }}>Aperçu local, sans session membre ni appel fournisseur</p>
        <h1 style={{ margin: "10px 0 0", fontSize: "clamp(34px, 5vw, 56px)", letterSpacing: "-.04em" }}>Assistant BUILD</h1>
      </section>
      {chapter ? <AssistantLauncher tier="full" userId="local-assistant-preview" chapter={{ id: chapter.id, title: chapter.title }} /> : null}
    </main>
  );
}
