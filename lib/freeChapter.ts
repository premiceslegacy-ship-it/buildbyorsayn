import { z } from "zod";
import { videoChapterSchema } from "@/lib/mux/adminLessons";

/** Au-delà, on préfère ne rien ouvrir : un chapitrage modifié par erreur ne doit pas offrir la vidéo entière. */
export const FREE_CHAPTER_MAX_SECONDS = 120;

/** Le premier chapitre s'arrête où commence le deuxième. `null` : chapitrage absent ou inattendu, rien n'est ouvert. */
export function freeChapterEnd(raw: unknown): number | null {
  const chapters = z.array(videoChapterSchema).safeParse(raw);
  if (!chapters.success || chapters.data.length < 2) return null;
  const [first, second] = [...chapters.data].sort((a, b) => a.startSeconds - b.startSeconds);
  const end = Math.floor(second.startSeconds);
  return first.startSeconds === 0 && end > 0 && end <= FREE_CHAPTER_MAX_SECONDS ? end : null;
}
