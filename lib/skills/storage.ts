import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import {
  type SkillCatalogItem,
} from "@/lib/skillsCatalog";
import { parseCurrentSkillsPublicationManifest, SKILLS_MANIFEST_PATH } from "@/lib/skills/publication";

const SKILLS_BUCKET = process.env.SUPABASE_SKILLS_BUCKET ?? "skills";

export type StoredSkillContent = {
  body: string | Uint8Array;
  contentType: string;
};

export type StoredSkillRequestOptions = {
  signal?: AbortSignal;
  timeoutMs?: number;
};

/**
 * Downloads and verifies a published skill artifact from Supabase Storage
 * against the signed manifest (SHA-256), the same trust chain enforced by
 * scripts/sync-skills-to-supabase.ts. Shared between the HTTP download
 * route and the MCP get_skill tool so the verification logic exists once.
 */
export async function getStoredSkillContent(
  skill: SkillCatalogItem,
  options: StoredSkillRequestOptions = {}
): Promise<StoredSkillContent | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }
  const timeoutMs = options.timeoutMs ?? 10_000;
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return null;

  const supabaseAdmin = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const timeout = AbortSignal.timeout(timeoutMs);
        const signals = [init?.signal, options.signal, timeout].filter(
          (signal): signal is AbortSignal => signal instanceof AbortSignal
        );
        const signal = signals.length === 1 ? signals[0] : AbortSignal.any(signals);
        return fetch(input, { ...init, cache: "no-store", signal });
      },
    },
  });
  const storage = supabaseAdmin.storage.from(SKILLS_BUCKET);

  const { data: manifestData, error: manifestError } = await storage.download(
    SKILLS_MANIFEST_PATH
  );
  if (manifestError || !manifestData) return null;

  let manifest: ReturnType<typeof parseCurrentSkillsPublicationManifest> = null;
  try {
    manifest = parseCurrentSkillsPublicationManifest(
      JSON.parse(Buffer.from(await manifestData.arrayBuffer()).toString("utf8"))
    );
  } catch {
    manifest = null;
  }

  const artifact = manifest?.artifacts.find(
    (item) => item.fileName === skill.fileName
  );
  if (!artifact) return null;

  const { data, error } = await storage.download(artifact.storagePath);
  if (error || !data) return null;

  const buffer = Buffer.from(await data.arrayBuffer());
  const digest = createHash("sha256").update(buffer).digest("hex");
  if (digest !== artifact.sha256) return null;

  if (skill.fileName.endsWith(".md")) {
    return {
      body: buffer.toString("utf8"),
      contentType: "text/markdown; charset=utf-8",
    };
  }

  return {
    body: new Uint8Array(buffer),
    contentType: "application/zip",
  };
}

/**
 * Texte lisible par l'assistant : le fichier markdown, ou le SKILL.md placé à la racine de l'archive.
 * Nos archives sont écrites sans compression par scripts/sync-skills-to-supabase.ts et déjà vérifiées par SHA-256.
 */
export function readSkillEntryText(body: string | Uint8Array): string | null {
  if (typeof body === "string") return body;
  const zip = Buffer.from(body.buffer, body.byteOffset, body.byteLength);
  let offset = 0;
  while (offset + 30 <= zip.length && zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const nameEnd = offset + 30 + zip.readUInt16LE(offset + 26);
    const start = nameEnd + zip.readUInt16LE(offset + 28);
    if (zip.readUInt16LE(offset + 8) !== 0 || start + size > zip.length) return null;
    if (/^[^/]+\/SKILL\.md$/.test(zip.toString("utf8", offset + 30, nameEnd))) {
      return zip.toString("utf8", start, start + size);
    }
    offset = start + size;
  }
  return null;
}
