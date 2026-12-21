import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("une navigation protégée ordinaire ne déclenche aucun appel Stripe", () => {
  const result = spawnSync(process.execPath, [
    "--import", "./tests/fixtures/serverOnlyStub.mjs",
    "--import", "tsx",
    "--experimental-test-module-mocks",
    "--test",
    "tests/fixtures/proxyNoClaimHarness.inner.ts",
  ], { encoding: "utf8", env: { ...process.env, NODE_ENV: "test" } });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});
