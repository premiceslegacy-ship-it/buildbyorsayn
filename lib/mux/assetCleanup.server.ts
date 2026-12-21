import "server-only";

import { createAdminSupabase } from "@/lib/supabase/admin";
import { createMuxAdminClient } from "./adminServer";
import { removeStoredVideoThumbnail } from "./thumbnail.server";

export async function cleanupMuxAsset(
  muxAssetId: string,
  signal?: AbortSignal,
  options: { requireDue?: boolean } = {},
): Promise<boolean> {
  const admin = createAdminSupabase({ signal });
  const { data: row, error } = await admin
    .from("video_asset_cleanup")
    .select("id,status,attempts,updated_at,storage_path,next_attempt_at")
    .eq("mux_asset_id", muxAssetId)
    .maybeSingle();
  if (error) throw new Error("La file de nettoyage vidéo est indisponible.");
  if (!row || row.status === "completed") return true;
  // Fresh processing rows belong to another worker. A stale lease may be
  // reclaimed, but only if the exact row snapshot is still current.
  const updatedAt = Date.parse(row.updated_at);
  if (row.status === "processing" && (!Number.isFinite(updatedAt) || Date.now() - updatedAt < STALE_PROCESSING_MS)) return false;

  const attempts = Number.isInteger(row.attempts) ? row.attempts + 1 : 1;
  const claimedAt = new Date().toISOString();
  let claim = admin.from("video_asset_cleanup").update({
    status: "processing",
    attempts,
    updated_at: claimedAt,
    next_attempt_at: new Date(Date.parse(claimedAt) + STALE_PROCESSING_MS).toISOString(),
  }).eq("id", row.id).eq("status", row.status).eq("attempts", row.attempts)
    .eq("updated_at", row.updated_at);
  if (options.requireDue) claim = claim.lte("next_attempt_at", new Date().toISOString());
  const { data: claimed, error: processingError } = await claim.select("id").maybeSingle();
  if (processingError) throw new Error("Le nettoyage Mux n'a pas pu être réservé.");
  if (!claimed) return false;

  try {
    await createMuxAdminClient().video.assets.delete(muxAssetId);
  } catch (cause) {
    const status = typeof cause === "object" && cause !== null && "status" in cause
      ? Number((cause as { status?: unknown }).status)
      : 0;
    if (status !== 404) {
      const message = cause instanceof Error ? cause.message.slice(0, 500) : "Suppression Mux refusée.";
      const { error: failedError } = await admin.from("video_asset_cleanup").update({
        status: "failed",
        last_error: message,
        updated_at: new Date().toISOString(),
        next_attempt_at: nextAttemptAt(attempts),
      }).eq("id", row.id).eq("status", "processing").eq("attempts", attempts).eq("updated_at", claimedAt);
      if (failedError) throw new Error("Le nettoyage Mux n'a pas pu être journalisé.");
      return false;
    }
  }
  try {
    if (typeof row.storage_path === "string" && row.storage_path) {
      await removeStoredVideoThumbnail(row.storage_path, signal);
    }
  } catch (cause) {
    const message = cause instanceof Error ? cause.message.slice(0, 500) : "Suppression de la miniature refusée.";
    const { error: failedError } = await admin.from("video_asset_cleanup").update({
      status: "failed",
      last_error: message,
      updated_at: new Date().toISOString(),
      next_attempt_at: nextAttemptAt(attempts),
    }).eq("id", row.id).eq("status", "processing").eq("attempts", attempts).eq("updated_at", claimedAt);
    if (failedError) throw new Error("Le nettoyage de la miniature n'a pas pu être journalisé.");
    return false;
  }
  const { data: completedRow, error: completedError } = await admin.from("video_asset_cleanup").update({
    status: "completed",
    last_error: null,
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", row.id).eq("status", "processing").eq("attempts", attempts)
    .eq("updated_at", claimedAt).select("id").maybeSingle();
  if (completedError) throw new Error("Le nettoyage Mux n'a pas pu être confirmé.");
  return Boolean(completedRow);
}

const MAX_CLEANUP_PER_RUN = 20;
const MAX_ATTEMPTS = 8;
const RETRY_BASE_MS = 60_000;
const RETRY_MAX_MS = 60 * 60_000;
const STALE_PROCESSING_MS = 10 * 60_000;
const QUARANTINE_MS = 24 * 60 * 60_000;
const MAX_BACKLOG_AGE_MS = 24 * 60 * 60_000;

function nextAttemptAt(attempts: number) {
  const delay = attempts >= MAX_ATTEMPTS
    ? QUARANTINE_MS
    : Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** Math.min(attempts, 6));
  return new Date(Date.now() + delay).toISOString();
}

export async function cleanupPendingMuxAssets(signal?: AbortSignal) {
  const admin = createAdminSupabase({ signal });
  const now = new Date();
  const { data: rows, error } = await admin
    .from("video_asset_cleanup")
    .select("mux_asset_id,status,attempts,updated_at,created_at,next_attempt_at")
    .in("status", ["pending", "failed", "processing"])
    .lte("next_attempt_at", now.toISOString())
    .order("next_attempt_at", { ascending: true })
    .limit(MAX_CLEANUP_PER_RUN);
  if (error) throw new Error("La file de nettoyage vidéo est indisponible.");

  const { data: oldest, error: oldestError } = await admin
    .from("video_asset_cleanup")
    .select("created_at")
    .in("status", ["pending", "failed", "processing"])
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (oldestError) throw new Error("La file de nettoyage vidéo est indisponible.");

  let completed = 0;
  let failed = 0;
  let skipped = 0;
  for (const row of rows ?? []) {
    const eligibleAt = Date.parse(row.next_attempt_at ?? "");
    if (Number.isFinite(eligibleAt) && eligibleAt > Date.now()) {
      skipped += 1;
      continue;
    }
    if (await cleanupMuxAsset(row.mux_asset_id, signal, { requireDue: true })) completed += 1;
    else failed += 1;
  }
  const oldestAt = typeof oldest?.created_at === "string" ? Date.parse(oldest.created_at) : NaN;
  const backlogAgeMs = Number.isFinite(oldestAt) ? Math.max(0, now.getTime() - oldestAt) : 0;
  const degraded = failed > 0 || backlogAgeMs > MAX_BACKLOG_AGE_MS;
  return {
    scanned: rows?.length ?? 0,
    completed,
    failed,
    skipped,
    backlogAgeMs,
    degraded,
  };
}

export async function cleanupQueuedAssetsForSlot(
  blocId: string,
  position: number,
  currentVideoId: string,
  signal?: AbortSignal,
) {
  const admin = createAdminSupabase({ signal });
  const { data: previousVideos, error: videosError } = await admin
    .from("video_lessons")
    .select("id")
    .eq("bloc_id", blocId)
    .eq("position", position)
    .neq("id", currentVideoId)
    .not("replaced_at", "is", null);
  if (videosError) throw new Error("Les anciennes vidéos ne peuvent pas être vérifiées.");
  const previousIds = (previousVideos ?? []).map((video) => video.id);
  if (previousIds.length === 0) return true;
  const { data: rows, error: queueError } = await admin
    .from("video_asset_cleanup")
    .select("mux_asset_id")
    .in("video_id", previousIds)
    .in("status", ["pending", "failed"]);
  if (queueError) throw new Error("La file de nettoyage vidéo est indisponible.");
  for (const row of rows ?? []) {
    if (!await cleanupMuxAsset(row.mux_asset_id, signal)) return false;
  }
  return true;
}
