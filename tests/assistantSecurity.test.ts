import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import test from "node:test";
import {
  constantTimeEqual,
  isAssistantOAuthState,
  makeAssistantPkce,
  readMemberCredential,
  readOAuthState,
  sealMemberCredential,
  sealOAuthState,
} from "../lib/assistant/security";

const memberKey = `sk-or-v1-${"a".repeat(64)}`;
const encryptionSecret = () => randomBytes(32).toString("base64url");

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

test("assistant OAuth binds PKCE state and verifier to one user", async () => {
  const previous = process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY;
  process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY = encryptionSecret();
  try {
    const pkce = await makeAssistantPkce();
    const expectedChallenge = createHash("sha256").update(pkce.verifier, "utf8").digest("base64url");
    assert.equal(isAssistantOAuthState(pkce.state), true);
    assert.equal(pkce.challenge, expectedChallenge);
    const cookie = await sealOAuthState({ userId: "member-a", state: pkce.state, verifier: pkce.verifier });
    const stored = await readOAuthState(cookie, "member-a");
    assert.deepEqual(stored, { state: pkce.state, verifier: pkce.verifier });
    assert.equal(await readOAuthState(cookie, "member-b"), null);
    assert.equal(constantTimeEqual(stored?.state ?? "", `${pkce.state}x`), false);
    assert.equal(constantTimeEqual(stored?.state ?? "", pkce.state), true);
  } finally {
    restoreEnv("ASSISTANT_CREDENTIAL_ENCRYPTION_KEY", previous);
  }
});

test("encrypted provider credentials are owner-bound, versioned and reject tampering", async () => {
  const previous = process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY;
  process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY = encryptionSecret();
  try {
    const credential = { provider: "openrouter" as const, key: memberKey };
    const cookie = await sealMemberCredential("member-a", credential);
    assert.match(cookie, /^v1\./u);
    assert.equal(cookie.includes(memberKey), false);
    assert.deepEqual(await readMemberCredential(cookie, "member-a"), credential);
    assert.equal(await readMemberCredential(cookie, "member-b"), null);
    const [version, iv, ciphertext] = cookie.split(".");
    const tampered = `${version}.${iv}.${ciphertext.slice(0, -1)}${ciphertext.endsWith("a") ? "b" : "a"}`;
    assert.equal(await readMemberCredential(tampered, "member-a"), null);
  } finally {
    restoreEnv("ASSISTANT_CREDENTIAL_ENCRYPTION_KEY", previous);
  }
});

test("missing encryption secret fails closed for stored credentials and OAuth state", async () => {
  const previous = process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY;
  delete process.env.ASSISTANT_CREDENTIAL_ENCRYPTION_KEY;
  try {
    assert.equal(await readMemberCredential("v1.invalid.invalid", "member-a"), null);
    assert.equal(await readOAuthState("v1.invalid.invalid", "member-a"), null);
    await assert.rejects(sealMemberCredential("member-a", { provider: "openrouter", key: memberKey }));
    await assert.rejects(sealOAuthState({ userId: "member-a", state: "a".repeat(43), verifier: "b".repeat(43) }));
  } finally {
    restoreEnv("ASSISTANT_CREDENTIAL_ENCRYPTION_KEY", previous);
  }
});
