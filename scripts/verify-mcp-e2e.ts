import { ARCHIVED_SKILL_MESSAGE } from "../lib/mcp/server";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createClient } from "@supabase/supabase-js";
import { config as loadEnv } from "dotenv";
import { hashRateLimitSubject } from "../lib/mcp/security";
import {
  MCP_TIER_THRESHOLDS,
  validateCleanupReadback,
} from "./mcp-tier-contract";
import {
  assertMcpSuccess,
  assertTextToolResult,
  assertToolsList,
  sanitizeE2eDiagnostic,
} from "./mcp-e2e-assertions";

loadEnv({ path: ".env.e2e.local", quiet: true });

const requestedTier = process.env.MCP_E2E_TIER;
if (requestedTier !== undefined && requestedTier !== "beginner" && requestedTier !== "full") {
  throw new Error("MCP_E2E_TIER must be beginner or full.");
}
const E2E_TIER = (requestedTier ?? "beginner") as "beginner" | "full";

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const RESOURCE = `${BASE_URL}/api/mcp`;
const TEST_ADDRESS = `203.0.113.${(Date.now() % 250) + 1}`;
const TRUSTED_NETWORK_HEADER = { "x-vercel-forwarded-for": TEST_ADDRESS };
const TOOLS_LIST_P50_LIMIT_MS = MCP_TIER_THRESHOLDS.toolsListP50MsLessThan;
const TOOLS_LIST_P95_LIMIT_MS = MCP_TIER_THRESHOLDS.toolsListP95MsLessThan;
const CONCURRENT_LIMIT_MS = MCP_TIER_THRESHOLDS.concurrentBatchMsLessThan;
const KNOWLEDGE_SEARCH_LIMIT_MS = MCP_TIER_THRESHOLDS.knowledgeSearchMsLessThan;
const LOCKED_SKILL_RESPONSE =
  "Ce skill (palier full) est au-dessus du palier actuel (beginner). Son contenu reste verrouillé.";
const ARCHIVED_SKILL_RESPONSE = ARCHIVED_SKILL_MESSAGE;
const OAUTH_FIXTURE_TABLES = [
  ["temporaryAuthorizationRequestsRemaining", "mcp_authorization_requests"],
  ["temporaryAuthorizationCodesRemaining", "mcp_authorization_codes"],
  ["temporaryAccessTokensRemaining", "mcp_access_tokens"],
  ["temporaryRefreshTokensRemaining", "mcp_refresh_tokens"],
] as const;
const REQUIRED_ENV = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "OPENROUTER_API_KEY",
  "KNOWLEDGE_EMBEDDING_PROVIDER",
  "KNOWLEDGE_EMBEDDING_MODEL",
  "MCP_DCR_RATE_LIMIT_PEPPER",
  "MCP_REQUEST_RATE_LIMIT_PEPPER",
  "MCP_TOKEN_RATE_LIMIT_PEPPER",
] as const;

for (const key of REQUIRED_ENV) {
  if (!process.env[key]) throw new Error(`${key} is required for the MCP E2E gate.`);
}

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

function opaqueToken(): string {
  return randomBytes(32).toString("base64url");
}

function sha256Base64Url(value: string): string {
  return createHash("sha256").update(value, "ascii").digest("base64url");
}

function timedFetch(
  input: string | URL | Request,
  init?: RequestInit,
  timeoutMs = 15_000
): Promise<Response> {
  return fetch(input, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

async function json<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) throw new Error(`Expected JSON from ${response.url}, received an empty body (HTTP ${response.status}).`);
  return JSON.parse(text) as T;
}
function pngDimensions(bytes: Uint8Array): { width: number; height: number } {
  assert.deepEqual(Array.from(bytes.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

async function waitForServer(child: ChildProcess): Promise<void> {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Next server exited with code ${child.exitCode}.`);
    try {
      const response = await timedFetch(`${BASE_URL}/.well-known/oauth-authorization-server`, undefined, 2_000);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await delay(250);
  }
  throw new Error("Next server did not become ready within 90 seconds.");
}

async function assertPortAvailable(): Promise<void> {
  await new Promise<void>((resolvePort, rejectPort) => {
    const probe = createServer();
    probe.once("error", () => rejectPort(new Error(`Port ${PORT} is already in use.`)));
    probe.listen(PORT, "127.0.0.1", () => probe.close(() => resolvePort()));
  });
}

function startServer(): { child: ChildProcess; logs: (sensitiveValues: readonly string[]) => string } {
  const lines: string[] = [];
  const child = spawn(
    process.execPath,
    [resolve("node_modules/next/dist/bin/next"), "start", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        MCP_OAUTH_ISSUER: BASE_URL,
        NEXT_PUBLIC_APP_URL: BASE_URL,
        MCP_ALLOWED_ORIGINS: "https://claude.ai,https://chatgpt.com",
      },
      stdio: ["ignore", "pipe", "pipe"],
    }
  );
  const collect = (chunk: Buffer) => {
    lines.push(chunk.toString("utf8"));
    if (lines.length > 100) lines.shift();
  };
  child.stdout?.on("data", collect);
  child.stderr?.on("data", collect);
  return {
    child,
    logs: (sensitiveValues) => sanitizeE2eDiagnostic(lines.join(""), sensitiveValues),
  };
}

async function stopServer(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null) return;
  child.kill("SIGTERM");
  await Promise.race([
    new Promise<void>((resolveExit) => child.once("exit", () => resolveExit())),
    delay(5_000).then(() => {
      if (child.exitCode === null) child.kill("SIGKILL");
    }),
  ]);
}

async function tokenRequest(params: URLSearchParams): Promise<{ response: Response; body: Record<string, unknown> }> {
  const response = await timedFetch(`${BASE_URL}/api/mcp/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      ...TRUSTED_NETWORK_HEADER,
    },
    body: params,
  });
  return { response, body: await json<Record<string, unknown>>(response) };
}

function parseMcpPayload(text: string): Record<string, unknown> {
  const dataLine = text.split(/\r?\n/).find((line) => line.startsWith("data:"));
  return JSON.parse(dataLine ? dataLine.slice(5).trim() : text) as Record<string, unknown>;
}

function percentile(samples: number[], fraction: number): number {
  const sorted = [...samples].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1);
  return Math.round(sorted[index] * 10) / 10;
}

async function mcpRequest(accessToken: string, body: Record<string, unknown>): Promise<{
  status: number;
  payload: Record<string, unknown>;
}> {
  const response = await timedFetch(RESOURCE, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
      Origin: "https://claude.ai",
      "Mcp-Protocol-Version": "2025-06-18",
      ...TRUSTED_NETWORK_HEADER,
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    payload: text ? parseMcpPayload(text) : {},
  };
}

/**
 * Exercise the SDK's real Streamable HTTP client after the OAuth exchange.
 * The raw requests above retain protocol-level assertions; this client proves
 * the transport's initialize/list/call path against the same bearer token.
 */
async function runSdkClient(accessToken: string): Promise<void> {
  const client = new Client(
    { name: "BUILD MCP SDK E2E", version: "1.0.0" },
    { capabilities: {} },
  );
  const transport = new StreamableHTTPClientTransport(new URL(RESOURCE), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Origin: "https://claude.ai",
        ...TRUSTED_NETWORK_HEADER,
      },
    },
  });
  try {
    await client.connect(transport);
    const tools = await client.listTools();
    assertToolsList(tools);
    const result = await client.callTool({
      name: "list_available_content",
      arguments: {},
    });
    assertTextToolResult(result);
  } finally {
    await client.close().catch(() => undefined);
  }
}

function temporaryRateLimitSubjects(): string[] {
  return [
    hashRateLimitSubject("mcp-dcr", TEST_ADDRESS, process.env.MCP_DCR_RATE_LIMIT_PEPPER!),
    hashRateLimitSubject("mcp-token", TEST_ADDRESS, process.env.MCP_TOKEN_RATE_LIMIT_PEPPER!),
    hashRateLimitSubject("mcp-request", TEST_ADDRESS, process.env.MCP_REQUEST_RATE_LIMIT_PEPPER!),
  ];
}

async function verifyCleanup(
  userId: string | null,
  clientId: string | null,
  videoFixtureIds: readonly string[],
): Promise<Record<string, number>> {
  const failures: string[] = [];
  const readback: Record<string, number> = {};
  if (clientId) {
    const { count, error } = await admin
      .from("mcp_oauth_clients")
      .select("client_id", { count: "exact", head: true })
      .eq("client_id", clientId);
    readback.temporaryOAuthClientsRemaining = count ?? -1;
    if (error || count !== 0) failures.push("temporary OAuth client remains");
    for (const [key, table] of OAUTH_FIXTURE_TABLES) {
      const { count: childCount, error: childError } = await admin
        .from(table)
        .select("client_id", { count: "exact", head: true })
        .eq("client_id", clientId);
      readback[key] = childCount ?? -1;
      if (childError || childCount !== 0) failures.push(`${table} rows remain`);
    }
  }
  if (userId) {
    const { count, error } = await admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("id", userId);
    readback.temporaryProfilesRemaining = count ?? -1;
    if (error || count !== 0) failures.push("temporary profile remains");
    const authReadback = await admin.auth.admin.getUserById(userId);
    readback.temporaryAuthUsersRemaining = authReadback.data.user ? 1 : 0;
    if (authReadback.data.user) failures.push("temporary auth user remains");
    const authReadStatus = (authReadback.error as { status?: number } | null)?.status;
    if (authReadback.error && authReadStatus !== 404) failures.push("auth user readback failed");
  }
  if (videoFixtureIds.length > 0) {
    const { count, error } = await admin
      .from("video_lessons")
      .select("id", { count: "exact", head: true })
      .in("id", videoFixtureIds);
    if (error || count !== 0) failures.push("temporary video fixtures remain");
  }
  const { count: rateLimitCount, error: rateLimitReadError } = await admin
    .from("mcp_rate_limits")
    .select("subject", { count: "exact", head: true })
    .in("subject", temporaryRateLimitSubjects());
  readback.temporaryRateLimitRowsRemaining = rateLimitCount ?? -1;
  if (rateLimitReadError || rateLimitCount !== 0) failures.push("temporary rate-limit rows remain");
  if (failures.length > 0) throw new Error(`E2E cleanup verification failed: ${failures.join(", ")}.`);
  return validateCleanupReadback(readback);
}

async function cleanup(
  userId: string | null,
  clientId: string | null,
  videoFixtureIds: readonly string[],
): Promise<Record<string, number>> {
  const failures: string[] = [];
  if (clientId) {
    const { error } = await admin.from("mcp_oauth_clients").delete().eq("client_id", clientId);
    if (error) failures.push("OAuth client deletion failed");
  }
  if (videoFixtureIds.length > 0) {
    const { error } = await admin.from("video_lessons").delete().in("id", videoFixtureIds);
    if (error) failures.push("video fixture deletion failed");
  }
  if (userId) {
    const { error: profileError } = await admin.from("profiles").delete().eq("id", userId);
    if (profileError) failures.push("profile deletion failed");
    const { error: userError } = await admin.auth.admin.deleteUser(userId);
    if (userError) failures.push("auth user deletion failed");
  }
  const { error: rateLimitError } = await admin
    .from("mcp_rate_limits")
    .delete()
    .in("subject", temporaryRateLimitSubjects());
  if (rateLimitError) failures.push("rate-limit deletion failed");

  let readback: Record<string, number> = {};
  try {
    readback = await verifyCleanup(userId, clientId, videoFixtureIds);
  } catch {
    failures.push("readback verification failed");
  }
  if (failures.length > 0) throw new Error(`E2E cleanup failed: ${failures.join(", ")}.`);
  return readback;
}

async function main(): Promise<void> {
  const report: Record<string, unknown> = { tier: E2E_TIER };
  let userId: string | null = null;
  let clientId: string | null = null;
  const videoFixtureIds: string[] = [];
  let server: ReturnType<typeof startServer> | null = null;
  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;
  let failure: unknown = null;
  const sensitiveValues = new Set<string>();

  try {
    await assertPortAvailable();
    server = startServer();
    await waitForServer(server.child);
    const authorizationMetadata = await json<Record<string, unknown>>(
      await timedFetch(`${BASE_URL}/.well-known/oauth-authorization-server`)
    );
    const protectedResourceMetadata = await json<Record<string, unknown>>(
      await timedFetch(`${BASE_URL}/.well-known/oauth-protected-resource`)
    );
    assert.equal(authorizationMetadata.issuer, BASE_URL);
    assert.equal(protectedResourceMetadata.resource, RESOURCE);
    assert.deepEqual(protectedResourceMetadata.authorization_servers, [BASE_URL]);
    for (const [size, expected] of [["512", 512], ["192", 192]] as const) {
      const logoResponse = await timedFetch(`${BASE_URL}/api/mcp/logo?size=${size}`);
      assert.equal(logoResponse.status, 200);
      assert.match(logoResponse.headers.get("content-type") ?? "", /^image\/png(?:;|$)/);
      assert.deepEqual(pngDimensions(new Uint8Array(await logoResponse.arrayBuffer())), {
        width: expected,
        height: expected,
      });
    }
    report.discovery = "PASS";

    const stamp = Date.now();
    const email = `hermes-mcp-e2e-${stamp}@example.invalid`;
    const password = `Build-Mcp-${stamp}-Aa9!`;
    sensitiveValues.add(email);
    sensitiveValues.add(password);
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (createError || !created.user) throw createError ?? new Error("Could not create E2E user.");
    userId = created.user.id;
    const { error: profileError } = await admin.from("profiles").upsert({
      id: userId,
      email,
      tier: E2E_TIER,
    });
    if (profileError) throw new Error("Could not grant the temporary E2E tier.");
    const fixtureOwnerId = userId;
    if (!fixtureOwnerId) throw new Error("E2E user identifier is missing.");
    const publishedVideoId = randomUUID();
    const lockedVideoId = randomUUID();
    const draftVideoId = randomUUID();
    videoFixtureIds.push(publishedVideoId, lockedVideoId, draftVideoId);
    const videoNow = new Date().toISOString();
    const { error: videoFixtureError } = await admin.from("video_lessons").insert([
      {
        id: publishedVideoId,
        bloc_id: "1",
        position: 991,
        title: "Vidéo E2E publiée",
        summary: "Résumé de la vidéo publiée pour le contrôle MCP.",
        transcript: "Transcription publiée de contrôle MCP, accessible au bon palier.",
        deliverables: [],
        chapters: [{ index: 1, title: "Introduction", startSeconds: 0 }],
        tier_required: "beginner",
        status: "ready",
        mux_upload_id: `mcp-e2e-upload-${stamp}-published`,
        mux_asset_id: `mcp-e2e-asset-${stamp}-published`,
        playback_id: `mcp-e2e-playback-${stamp}-published`,
        duration_seconds: 60,
        created_by: fixtureOwnerId,
        approved_by: fixtureOwnerId,
        approved_at: videoNow,
        published_at: videoNow,
        thumbnail: "mux:1",
      },
      {
        id: lockedVideoId,
        bloc_id: "1",
        position: 992,
        title: "Vidéo E2E verrouillée",
        summary: "Résumé d'une vidéo d'un palier supérieur.",
        transcript: "Transcription verrouillée de contrôle MCP, réservée au coffre.",
        deliverables: [],
        chapters: [{ index: 1, title: "Introduction", startSeconds: 0 }],
        tier_required: "full",
        status: "ready",
        mux_upload_id: `mcp-e2e-upload-${stamp}-locked`,
        mux_asset_id: `mcp-e2e-asset-${stamp}-locked`,
        playback_id: `mcp-e2e-playback-${stamp}-locked`,
        duration_seconds: 60,
        created_by: fixtureOwnerId,
        approved_by: fixtureOwnerId,
        approved_at: videoNow,
        published_at: videoNow,
        thumbnail: "mux:1",
      },
      {
        id: draftVideoId,
        bloc_id: "1",
        position: 993,
        title: "Vidéo E2E brouillon",
        summary: "Ce brouillon ne doit jamais sortir du serveur MCP.",
        transcript: "Transcription d'un brouillon de contrôle MCP.",
        deliverables: [],
        chapters: [{ index: 1, title: "Introduction", startSeconds: 0 }],
        tier_required: "beginner",
        status: "ready",
        mux_upload_id: `mcp-e2e-upload-${stamp}-draft`,
        mux_asset_id: `mcp-e2e-asset-${stamp}-draft`,
        playback_id: `mcp-e2e-playback-${stamp}-draft`,
        duration_seconds: 60,
        created_by: fixtureOwnerId,
      },
    ]);
    if (videoFixtureError) throw new Error(`Could not create temporary video fixtures: ${videoFixtureError.code ?? ""} ${videoFixtureError.message}`);


    const redirectUri = `${BASE_URL}/mcp-callback`;
    const registrationResponse = await timedFetch(`${BASE_URL}/api/mcp/oauth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...TRUSTED_NETWORK_HEADER },
      body: JSON.stringify({
        client_name: "BUILD MCP automated E2E",
        redirect_uris: [redirectUri],
        token_endpoint_auth_method: "none",
        scope: "mcp",
      }),
    });
    const registration = await json<Record<string, unknown>>(registrationResponse);
    if (typeof registration.client_id === "string") {
      clientId = registration.client_id;
      sensitiveValues.add(clientId);
    }
    assert.equal(registrationResponse.status, 201);
    assert.equal(typeof registration.client_id, "string");
    assert.equal(registration.scope, "mcp");
    assert.ok(clientId);
    report.dynamicClientRegistration = "PASS";

    const verifier = opaqueToken();
    const challenge = sha256Base64Url(verifier);
    const state = opaqueToken();
    sensitiveValues.add(verifier);
    sensitiveValues.add(challenge);
    sensitiveValues.add(state);
    const authorizeUrl = new URL(`${BASE_URL}/api/mcp/oauth/authorize`);
    for (const [key, value] of Object.entries({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      code_challenge: challenge,
      code_challenge_method: "S256",
      state,
      resource: RESOURCE,
      scope: "mcp",
    })) authorizeUrl.searchParams.set(key, value);

    browser = await chromium.launch({ headless: true, channel: "chrome" });
    // Sur Vercel, ce en-tête est posé par la plateforme ; les quotas d'autorisation refusent sans lui.
    const context = await browser.newContext({ extraHTTPHeaders: TRUSTED_NETWORK_HEADER });
    const page = await context.newPage();
    await page.goto(authorizeUrl.toString());
    await page.getByLabel(/e.?mail|identifiant/i).fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/mcp\/consent\?request=/, { timeout: 30_000 });
    await page.getByRole("heading", { name: "Connecter BUILD MCP automated E2E à BUILD" }).waitFor();
    await page.getByText("L’identité de cette application n’a pas pu être confirmée", { exact: false }).waitFor();
    await page.getByText("Afficher les détails techniques", { exact: true }).click();
    await page.getByText(redirectUri, { exact: true }).waitFor();
    report.loginAndConsentScreen = "PASS";

    await page.getByRole("button", { name: "Autoriser BUILD MCP automated E2E" }).click();
    await page.waitForURL((url) => url.pathname === "/mcp-callback" && url.searchParams.has("code"), {
      timeout: 30_000,
    });
    const callback = new URL(page.url());
    const code = callback.searchParams.get("code");
    assert.ok(code);
    sensitiveValues.add(code);
    assert.equal(callback.searchParams.get("state"), state);
    report.authorizationCode = "PASS";

    const codeParams = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: verifier,
      resource: RESOURCE,
    });
    const wrongVerifierParams = new URLSearchParams(codeParams);
    const wrongVerifier = opaqueToken();
    sensitiveValues.add(wrongVerifier);
    wrongVerifierParams.set("code_verifier", wrongVerifier);
    const wrongVerifierExchange = await tokenRequest(wrongVerifierParams);
    assert.equal(wrongVerifierExchange.response.status, 400);
    assert.equal(wrongVerifierExchange.body.error, "invalid_grant");
    report.wrongPkceVerifierDeniedWithoutConsumption = "PASS";

    const issued = await tokenRequest(codeParams);
    assert.equal(issued.response.status, 200);
    assert.equal(issued.body.token_type, "Bearer");
    assert.equal(issued.body.expires_in, 900);
    assert.equal(typeof issued.body.access_token, "string");
    assert.equal(typeof issued.body.refresh_token, "string");
    const firstAccessToken = issued.body.access_token as string;
    const firstRefreshToken = issued.body.refresh_token as string;
    sensitiveValues.add(firstAccessToken);
    sensitiveValues.add(firstRefreshToken);
    report.tokenExchange = "PASS";

    const reusedCode = await tokenRequest(codeParams);
    assert.equal(reusedCode.response.status, 400);
    assert.equal(reusedCode.body.error, "invalid_grant");
    report.authorizationCodeReplayDenied = "PASS";

    const oversizedMcp = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 0,
      method: "tools/call",
      params: { name: "search_knowledge", arguments: { query: "x".repeat(70_000) } },
    });
    assert.equal(oversizedMcp.status, 413);
    assert.equal(oversizedMcp.payload.error, "payload_too_large");
    report.payloadLimit = "PASS";

    const initialize = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "BUILD MCP automated E2E", version: "1.0.0" },
      },
    });
    assert.equal(initialize.status, 200);
    const initializeResult = assertMcpSuccess(initialize.payload, 1);
    const serverInfo = initializeResult.serverInfo as { icons?: unknown; name?: unknown } | undefined;
    assert.equal(serverInfo?.name, "build-by-orsayn");
    assert.ok(Array.isArray(serverInfo?.icons));
    assert.deepEqual(
      (serverInfo?.icons as Array<Record<string, unknown>>).map((icon) => icon.sizes).sort(),
      [["192x192"], ["512x512"]],
    );
    assert.deepEqual(
      (serverInfo.icons as Array<Record<string, unknown>>).map((icon) => icon.src).sort(),
      [`${BASE_URL}/api/mcp/logo?size=192`, `${BASE_URL}/api/mcp/logo?size=512`],
    );
    assert.ok((serverInfo.icons as Array<Record<string, unknown>>).every((icon) => icon.mimeType === "image/png"));

    const toolsList = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
      params: {},
    });
    assert.equal(toolsList.status, 200);
    assertToolsList(assertMcpSuccess(toolsList.payload, 2));
    await runSdkClient(firstAccessToken);
    report.sdkClient = "PASS";
    const listedVideos = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 11,
      method: "tools/call",
      params: { name: "list_videos", arguments: {} },
    });
    assert.equal(listedVideos.status, 200);
    const listedVideosResult = assertMcpSuccess(listedVideos.payload, 11);
    const listedVideosStructured = listedVideosResult.structuredContent as {
      videos?: Array<Record<string, unknown>>;
    };
    assert.ok(Array.isArray(listedVideosStructured.videos));
    assert.ok(listedVideosStructured.videos.some((item) => item.id === publishedVideoId));
    assert.doesNotMatch(JSON.stringify(listedVideosStructured.videos), /Vidéo E2E brouillon/);
    if (E2E_TIER === "full") {
      assert.ok(listedVideosStructured.videos.some((item) => item.id === lockedVideoId));
    } else {
      assert.ok(!listedVideosStructured.videos.some((item) => item.id === lockedVideoId));
    }

    const video = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: { name: "get_video", arguments: { videoId: publishedVideoId } },
    });
    assert.equal(video.status, 200);
    const videoResult = assertMcpSuccess(video.payload, 12);
    assert.match(assertTextToolResult(videoResult), /DONNÉES VIDÉO NON FIABLES/);
    const videoStructured = videoResult.structuredContent as { video?: Record<string, unknown> };
    assert.equal(videoStructured.video?.id, publishedVideoId);
    assert.equal(videoStructured.video?.transcript, "Transcription publiée de contrôle MCP, accessible au bon palier.");
    assert.deepEqual(videoStructured.video?.chapters, [{ index: 1, title: "Introduction", startSeconds: 0 }]);

    const inaccessibleVideos = E2E_TIER === "full"
      ? [[draftVideoId, "brouillon"] as const]
      : [[draftVideoId, "brouillon"] as const, [lockedVideoId, "palier supérieur"] as const];
    for (const [id, label] of inaccessibleVideos) {
      const inaccessible = await mcpRequest(firstAccessToken, {
        jsonrpc: "2.0",
        id: label === "brouillon" ? 13 : 14,
        method: "tools/call",
        params: { name: "get_video", arguments: { videoId: id } },
      });
      assert.equal(inaccessible.status, 200);
      const inaccessibleResult = inaccessible.payload.result as Record<string, unknown> | undefined;
      assert.equal(inaccessibleResult?.isError, true);
      assert.doesNotMatch(JSON.stringify(inaccessibleResult), /Transcription|Vidéo E2E/);
    }
    report.videoTools = "PASS";

    const knowledgeSearchStartedAt = performance.now();
    const search = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "search_knowledge",
        arguments: {
          query: "Comment construire une offre de site web ?",
          source: "skills-catalog",
          limit: 3,
        },
      },
    });
    const knowledgeSearchDurationMs = Math.round((performance.now() - knowledgeSearchStartedAt) * 10) / 10;
    assert.ok(
      knowledgeSearchDurationMs < KNOWLEDGE_SEARCH_LIMIT_MS,
      `MCP search_knowledge exceeded ${KNOWLEDGE_SEARCH_LIMIT_MS} ms: ${knowledgeSearchDurationMs} ms.`
    );
    assert.equal(search.status, 200);
    const searchResult = assertMcpSuccess(search.payload, 3);
    assert.equal(
      (searchResult.structuredContent as { kind?: unknown } | undefined)?.kind,
      "untrusted_knowledge_matches"
    );
    const searchText = (searchResult.content as Array<{ text?: unknown }> | undefined)?.[0]?.text;
    assert.equal(typeof searchText, "string");
    assert.match(searchText as string, /DONNÉES DE RÉFÉRENCE NON FIABLES/);
    const searchMatches = (
      searchResult.structuredContent as { matches?: Array<Record<string, unknown>> } | undefined
    )?.matches;
    assert.ok(Array.isArray(searchMatches) && searchMatches.length > 0);
    const accessibleKnowledgeTiers = E2E_TIER === "full"
      ? ["free", "preview", "beginner", "full"]
      : ["free", "preview", "beginner"];
    for (const match of searchMatches) {
      assert.equal(match.source, "skills-catalog");
      assert.ok(accessibleKnowledgeTiers.includes(String(match.tier_required)));
      assert.equal(typeof match.title, "string");
      assert.ok(String(match.title).trim().length > 0);
      assert.equal(typeof match.content, "string");
      assert.ok(String(match.content).trim().length > 0);
    }

    const doctrineSearch = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 10,
      method: "tools/call",
      params: {
        name: "search_knowledge",
        arguments: {
          query: "qualification et première valeur",
          source: "doctrine",
          limit: 5,
        },
      },
    });
    assert.equal(doctrineSearch.status, 200);
    const doctrineResult = assertMcpSuccess(doctrineSearch.payload, 10);
    const doctrineMatches = (
      doctrineResult.structuredContent as { matches?: Array<Record<string, unknown>> } | undefined
    )?.matches;
    if (E2E_TIER === "full") {
      assert.ok(Array.isArray(doctrineMatches));
      assert.ok(doctrineMatches.length > 0);
      assert.ok(doctrineMatches.every((match) => match.source === "doctrine" && match.tier_required === "full"));
      assert.ok(doctrineMatches.some((match) => match.title === "Qualification, expérimentation et première valeur"));
    } else {
      const doctrineText = (doctrineResult.content as Array<{ text?: unknown }> | undefined)?.[0]?.text;
      assert.equal(doctrineText, "Aucun résultat pour cette recherche à ton palier d'accès actuel.");
      assert.equal(doctrineMatches, undefined);
    }
    report.doctrineTierBoundary = "PASS";

    const getSkill = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {
        name: "get_skill",
        arguments: { slug: "oracle-site-web" },
      },
    });
    assert.equal(getSkill.status, 200);
    const getSkillText = assertTextToolResult(assertMcpSuccess(getSkill.payload, 4));
    assert.ok(getSkillText.length > 500, "get_skill returned an implausibly short skill body.");
    assert.match(getSkillText, /ORACLE[\s\S]*site web/i);
    assert.doesNotMatch(getSkillText, /palier superieur|momentanement indisponible/i);

    const availableContent = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "list_available_content", arguments: {} },
    });
    assert.equal(availableContent.status, 200);
    const availableContentText = assertTextToolResult(
      assertMcpSuccess(availableContent.payload, 5)
    );
    assert.match(availableContentText, new RegExp(`Palier actuel : ${E2E_TIER}`));
    const foundationSlugs = ["oracle-site-web", "premium-orsayn-design", "deep-research-vertical"];
    const coffreSlugs = ["oracle-by-orsayn", "backend-orsayn", "apple-design-skills"];
    const visibleSlugs = E2E_TIER === "full"
      ? [...foundationSlugs, ...coffreSlugs]
      : foundationSlugs;
    for (const slug of visibleSlugs) {
      assert.match(availableContentText, new RegExp(`\\(${slug}\\)`));
    }
    if (E2E_TIER === "full") {
      assert.doesNotMatch(availableContentText, /skill\(s\) supplémentaire\(s\)/);
    } else {
      assert.match(availableContentText, /3 skill\(s\) supplémentaire\(s\)/);
      assert.doesNotMatch(availableContentText, /\((?:oracle-by-orsayn|backend-orsayn|apple-design-skills)\)/);
    }
    const tierBoundary = await mcpRequest(firstAccessToken, {
      jsonrpc: "2.0",
      id: 9,
      method: "tools/call",
      params: { name: "get_skill", arguments: { slug: "oracle-by-orsayn" } },
    });
    assert.equal(tierBoundary.status, 200);
    const tierBoundaryText = assertTextToolResult(assertMcpSuccess(tierBoundary.payload, 9));
    if (E2E_TIER === "full") {
      assert.equal(tierBoundaryText, ARCHIVED_SKILL_RESPONSE);
    } else {
      assert.equal(tierBoundaryText, LOCKED_SKILL_RESPONSE);
    }
    report.tierBoundary = "PASS";
    report.authenticatedMcp = "PASS";
    report.runtimeTools = ["search_knowledge", "get_parcours", "get_skill", "list_available_content", "list_videos", "get_video"];

    const listLatencies: number[] = [];
    for (let index = 0; index < 20; index += 1) {
      const startedAt = performance.now();
      const response = await mcpRequest(firstAccessToken, {
        jsonrpc: "2.0",
        id: 100 + index,
        method: "tools/list",
        params: {},
      });
      listLatencies.push(performance.now() - startedAt);
      assert.equal(response.status, 200);
      assertToolsList(assertMcpSuccess(response.payload, 100 + index));
    }
    const p50 = percentile(listLatencies, 0.5);
    const p95 = percentile(listLatencies, 0.95);
    assert.ok(p50 < TOOLS_LIST_P50_LIMIT_MS, `MCP tools/list p50 exceeded ${TOOLS_LIST_P50_LIMIT_MS} ms: ${p50} ms.`);
    assert.ok(p95 < TOOLS_LIST_P95_LIMIT_MS, `MCP tools/list p95 exceeded ${TOOLS_LIST_P95_LIMIT_MS} ms: ${p95} ms.`);

    const concurrentStartedAt = performance.now();
    const concurrentResponses = await Promise.all(Array.from({ length: 8 }, (_, index) =>
      mcpRequest(firstAccessToken, {
        jsonrpc: "2.0",
        id: 200 + index,
        method: "tools/list",
        params: {},
      })
    ));
    const concurrentDuration = Math.round((performance.now() - concurrentStartedAt) * 10) / 10;
    assert.ok(concurrentResponses.every((response) => response.status === 200));
    concurrentResponses.forEach((response, index) => {
      assertToolsList(assertMcpSuccess(response.payload, 200 + index));
    });
    assert.ok(concurrentDuration < CONCURRENT_LIMIT_MS, `Eight concurrent MCP requests exceeded ${CONCURRENT_LIMIT_MS} ms: ${concurrentDuration} ms.`);
    report.performance = {
      toolsListSamples: listLatencies.length,
      toolsListP50Ms: p50,
      toolsListP95Ms: p95,
      concurrentRequests: concurrentResponses.length,
      concurrentDurationMs: concurrentDuration,
      knowledgeSearchDurationMs,
    };
    report.thresholds = MCP_TIER_THRESHOLDS;

    const refreshParams = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: firstRefreshToken,
      client_id: clientId,
      resource: RESOURCE,
    });
    const rotated = await tokenRequest(refreshParams);
    assert.equal(rotated.response.status, 200);
    assert.equal(typeof rotated.body.access_token, "string");
    assert.equal(typeof rotated.body.refresh_token, "string");
    const secondAccessToken = rotated.body.access_token as string;
    const secondRefreshToken = rotated.body.refresh_token as string;
    sensitiveValues.add(secondAccessToken);
    sensitiveValues.add(secondRefreshToken);
    report.refreshRotation = "PASS";

    const secondAccessBeforeReplay = await mcpRequest(secondAccessToken, {
      jsonrpc: "2.0",
      id: 6,
      method: "tools/list",
      params: {},
    });
    assert.equal(secondAccessBeforeReplay.status, 200);
    assertToolsList(assertMcpSuccess(secondAccessBeforeReplay.payload, 6));
    report.rotatedAccessValidBeforeReplay = "PASS";

    const replayedRefresh = await tokenRequest(refreshParams);
    assert.equal(replayedRefresh.response.status, 400);
    assert.equal(replayedRefresh.body.error, "invalid_grant");
    report.refreshReplayDetected = "PASS";

    const revokedFamilyCall = await mcpRequest(secondAccessToken, {
      jsonrpc: "2.0",
      id: 7,
      method: "tools/list",
      params: {},
    });
    assert.equal(revokedFamilyCall.status, 401);
    assert.equal(revokedFamilyCall.payload.error, "unauthorized");
    report.familyRevocation = "PASS";

    const revocationVerifier = opaqueToken();
    const revocationChallenge = sha256Base64Url(revocationVerifier);
    const revocationState = opaqueToken();
    sensitiveValues.add(revocationVerifier);
    sensitiveValues.add(revocationChallenge);
    sensitiveValues.add(revocationState);
    const revocationAuthorizeUrl = new URL(authorizeUrl);
    revocationAuthorizeUrl.searchParams.set("code_challenge", revocationChallenge);
    revocationAuthorizeUrl.searchParams.set("state", revocationState);
    await page.goto(revocationAuthorizeUrl.toString());
    if (new URL(page.url()).pathname === "/login") {
      await page.getByLabel(/e.?mail|identifiant/i).fill(email);
      await page.locator('input[name="password"]').fill(password);
      await page.locator('button[type="submit"]').click();
    }
    await page.waitForURL(/\/mcp\/consent\?request=/, { timeout: 30_000 });
    await page.getByRole("button", { name: "Autoriser" }).click();
    await page.waitForURL(
      (url) => url.pathname === "/mcp-callback" && url.searchParams.has("code"),
      { timeout: 30_000 }
    );
    const revocationCallback = new URL(page.url());
    const revocationCode = revocationCallback.searchParams.get("code");
    assert.ok(revocationCode);
    sensitiveValues.add(revocationCode);
    assert.equal(revocationCallback.searchParams.get("state"), revocationState);
    const revocationIssued = await tokenRequest(new URLSearchParams({
      grant_type: "authorization_code",
      code: revocationCode,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: revocationVerifier,
      resource: RESOURCE,
    }));
    assert.equal(revocationIssued.response.status, 200);
    assert.equal(typeof revocationIssued.body.access_token, "string");
    assert.equal(typeof revocationIssued.body.refresh_token, "string");
    const revocationAccessToken = revocationIssued.body.access_token as string;
    const revocationRefreshToken = revocationIssued.body.refresh_token as string;
    sensitiveValues.add(revocationAccessToken);
    sensitiveValues.add(revocationRefreshToken);
    const { error: userRevocationError } = await admin.rpc("revoke_mcp_user_connections", {
      p_user_id: userId,
    });
    assert.equal(userRevocationError, null);
    const revokedUserCall = await mcpRequest(revocationAccessToken, {
      jsonrpc: "2.0",
      id: 8,
      method: "tools/list",
      params: {},
    });
    assert.equal(revokedUserCall.status, 401);
    assert.equal(revokedUserCall.payload.error, "unauthorized");
    const revokedUserRefresh = await tokenRequest(new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: revocationRefreshToken,
      client_id: clientId,
      resource: RESOURCE,
    }));
    assert.equal(revokedUserRefresh.response.status, 400);
    assert.equal(revokedUserRefresh.body.error, "invalid_grant");
    report.userWideRevocation = "PASS";
  } catch (error) {
    failure = error;
  } finally {
    try {
      await browser?.close();
    } catch {
      failure ??= new Error("Could not close the E2E browser.");
    }
    try {
      const cleanupReadback = await cleanup(userId, clientId, videoFixtureIds);
      report.cleanup = "PASS";
      report.cleanupReadback = cleanupReadback;
    } catch (cleanupError) {
      failure ??= cleanupError;
    }
    try {
      if (server) await stopServer(server.child);
    } catch {
      failure ??= new Error("Could not stop the E2E server.");
    }
  }

  if (failure) {
    console.error(JSON.stringify({
      verdict: "FAIL",
      completed: report,
      failure: sanitizeE2eDiagnostic(failure, [...sensitiveValues]),
      serverLogs: server?.logs([...sensitiveValues]) ?? "Server was not started.",
    }, null, 2));
    process.exitCode = 1;
    return;
  }
  console.log(JSON.stringify({ verdict: "PASS", ...report }, null, 2));
}

await main();
