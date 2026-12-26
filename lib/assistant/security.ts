import { randomBytes, timingSafeEqual, webcrypto } from "node:crypto";

export const ASSISTANT_KEY_COOKIE = "build_assistant_key";
export const ASSISTANT_OAUTH_COOKIE = "build_assistant_oauth";
export const ASSISTANT_OAUTH_TTL_SECONDS = 10 * 60;
export const ASSISTANT_MEMBER_KEY_TTL_SECONDS = 30 * 24 * 60 * 60;
export const ASSISTANT_PROVIDERS = ["openai", "anthropic", "openrouter"] as const;
export type AssistantProvider = (typeof ASSISTANT_PROVIDERS)[number];
export type AssistantCredential = { provider: AssistantProvider; key: string };
const OPENAI_KEY_PATTERN = /^sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}$/u;
const ANTHROPIC_KEY_PATTERN = /^sk-ant-[A-Za-z0-9_-]{20,}$/u;
const KEY_PATTERN = /^sk-or-v1-[0-9a-f]{64}$/u;
const STATE_PATTERN = /^[A-Za-z0-9_-]{43}$/u;
const VERSION = "v1";

type StoredValue = { owner: string; value: string; expiresAt: number };

function encryptionKey(): Uint8Array | null {
  const encoded = process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY?.trim() ?? "";
  if (!/^[A-Za-z0-9_-]{43}$/u.test(encoded)) return null;
  try {
    const bytes = Buffer.from(encoded, "base64url");
    return bytes.length === 32 ? bytes : null;
  } catch {
    return null;
  }
}

export function assistantCredentialStorageReady(): boolean {
  return encryptionKey() !== null;
}

export function isAssistantProvider(value: unknown): value is AssistantProvider {
  return typeof value === "string" && ASSISTANT_PROVIDERS.includes(value as AssistantProvider);
}

export function isMemberCredentialKey(provider: AssistantProvider, value: unknown): value is string {
  if (typeof value !== "string" || value.length > 512) return false;
  if (provider === "openrouter") return isOpenRouterMemberKey(value);
  if (provider === "openai") return OPENAI_KEY_PATTERN.test(value);
  return ANTHROPIC_KEY_PATTERN.test(value);
}

export function isOpenRouterMemberKey(value: unknown): value is string {
  return typeof value === "string" && KEY_PATTERN.test(value);
}

export async function makeAssistantPkce(): Promise<{ state: string; verifier: string; challenge: string }> {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const digest = await webcrypto.subtle.digest("SHA-256", Buffer.from(verifier, "utf8"));
  return { state, verifier, challenge: Buffer.from(digest).toString("base64url") };
}

async function encryptValue(payload: StoredValue, cookieName: string): Promise<string> {
  const keyBytes = encryptionKey();
  if (!keyBytes) throw new Error("Assistant credential encryption is unavailable");
  const iv = randomBytes(12);
  const key = await webcrypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
  const aad = Buffer.from(`build-assistant:${VERSION}:${cookieName}`, "utf8");
  const ciphertext = await webcrypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
    key,
    Buffer.from(JSON.stringify(payload), "utf8"),
  );
  return `${VERSION}.${iv.toString("base64url")}.${Buffer.from(ciphertext).toString("base64url")}`;
}

async function decryptValue(value: string | undefined, cookieName: string): Promise<StoredValue | null> {
  const keyBytes = encryptionKey();
  if (!keyBytes || !value || value.length > 4_096) return null;
  const [version, ivText, cipherText, extra] = value.split(".");
  if (version !== VERSION || !ivText || !cipherText || extra !== undefined) return null;
  try {
    const iv = Buffer.from(ivText, "base64url");
    const ciphertext = Buffer.from(cipherText, "base64url");
    if (iv.length !== 12 || ciphertext.length < 17 || ciphertext.length > 3_000) return null;
    const key = await webcrypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["decrypt"]);
    const aad = Buffer.from(`build-assistant:${VERSION}:${cookieName}`, "utf8");
    const plaintext = await webcrypto.subtle.decrypt(
      { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
      key,
      ciphertext,
    );
    const parsed: unknown = JSON.parse(Buffer.from(plaintext).toString("utf8"));
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Partial<StoredValue>;
    if (
      typeof candidate.owner !== "string" ||
      typeof candidate.value !== "string" ||
      typeof candidate.expiresAt !== "number" ||
      !Number.isSafeInteger(candidate.expiresAt) ||
      candidate.expiresAt <= Date.now()
    ) return null;
    return candidate as StoredValue;
  } catch {
    return null;
  }
}

export async function sealMemberCredential(userId: string, credential: AssistantCredential): Promise<string> {
  if (!userId || !isMemberCredentialKey(credential.provider, credential.key)) throw new Error("Invalid member credential");
  return encryptValue({
    owner: userId,
    value: JSON.stringify(credential),
    expiresAt: Date.now() + ASSISTANT_MEMBER_KEY_TTL_SECONDS * 1_000,
  }, ASSISTANT_KEY_COOKIE);
}

export async function readMemberCredential(cookie: string | undefined, userId: string): Promise<AssistantCredential | null> {
  if (!userId) return null;
  const payload = await decryptValue(cookie, ASSISTANT_KEY_COOKIE);
  if (payload?.owner !== userId) return null;
  try {
    const parsed: unknown = JSON.parse(payload.value);
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Partial<AssistantCredential>;
    if (!isAssistantProvider(candidate.provider) || !isMemberCredentialKey(candidate.provider, candidate.key)) return null;
    return { provider: candidate.provider, key: candidate.key };
  } catch {
    return null;
  }
}

export async function sealOAuthState(input: {
  userId: string;
  state: string;
  verifier: string;
}): Promise<string> {
  if (!input.userId || !STATE_PATTERN.test(input.state) || !/^[A-Za-z0-9_-]{43}$/u.test(input.verifier)) {
    throw new Error("Invalid assistant OAuth state");
  }
  return encryptValue(
    { owner: input.userId, value: JSON.stringify({ state: input.state, verifier: input.verifier }), expiresAt: Date.now() + ASSISTANT_OAUTH_TTL_SECONDS * 1_000 },
    ASSISTANT_OAUTH_COOKIE,
  );
}

export async function readOAuthState(
  cookie: string | undefined,
  userId: string,
): Promise<{ state: string; verifier: string } | null> {
  if (!userId) return null;
  const payload = await decryptValue(cookie, ASSISTANT_OAUTH_COOKIE);
  if (!payload || payload.owner !== userId) return null;
  try {
    const parsed: unknown = JSON.parse(payload.value);
    if (!parsed || typeof parsed !== "object") return null;
    const value = parsed as { state?: unknown; verifier?: unknown };
    if (
      typeof value.state !== "string" || !STATE_PATTERN.test(value.state) ||
      typeof value.verifier !== "string" || !/^[A-Za-z0-9_-]{43}$/u.test(value.verifier)
    ) return null;
    return value as { state: string; verifier: string };
  } catch {
    return null;
  }
}

export function constantTimeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left, "utf8");
  const b = Buffer.from(right, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isAssistantOAuthState(value: string): boolean {
  return STATE_PATTERN.test(value);
}
