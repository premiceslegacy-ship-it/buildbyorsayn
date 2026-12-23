"use server";

import { createAdminSupabase } from "@/lib/supabase/admin";
import { freeChapterEnd } from "@/lib/freeChapter";
import { signMuxClipTokens } from "@/lib/mux/transcript.server";

export type FreeChapter =
  | { ok: true; playbackId: string; tokens: { playback: string; storyboard: string } }
  | { ok: false };

/**
 * Premier chapitre du bloc 1, lisible sans compte. La fin est inscrite dans le jeton signé : Mux ne sert
 * rien au-delà, même si l'adresse est modifiée. Aucun paramètre : l'appelant ne choisit ni la vidéo ni la durée.
 */
export async function getFreeChapter(): Promise<FreeChapter> {
  try {
    const { data, error } = await createAdminSupabase()
      .from("video_lessons")
      .select("playback_id,chapters")
      .eq("bloc_id", "1")
      .eq("position", 1)
      .eq("status", "ready")
      .not("published_at", "is", null)
      .is("replaced_at", null)
      .maybeSingle();
    if (error || !data?.playback_id) return { ok: false };
    const end = freeChapterEnd(data.chapters);
    if (end === null) return { ok: false };
    return { ok: true, playbackId: data.playback_id, tokens: await signMuxClipTokens(data.playback_id, end) };
  } catch (error) {
    console.error("free_chapter.failed", error instanceof Error ? error.name : "unknown");
    return { ok: false };
  }
}
