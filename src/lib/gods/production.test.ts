import assert from "node:assert/strict";
import test from "node:test";
import { claimLease, liveExecutionDecision, pricesDisagree, resolveEnvironment, seenIntent } from "./production.ts";

test("a client cannot move the server onto mainnet or test", () => {
  assert.equal(resolveEnvironment("MAINNET").environment, "PAPER");
  assert.equal(resolveEnvironment("TEST").environment, "PAPER");
  assert.match(resolveEnvironment("MAINNET").refused ?? "", /cannot change/);
  assert.equal(resolveEnvironment("PAPER").refused, null);
});

test("live execution stays blocked without a signer or owner pilot approval", () => {
  const decision = liveExecutionDecision({ environment: "MAINNET", signerReady: false, ownerApproved: false });
  assert.equal(decision.allow, false);
  assert.equal(decision.status, "BLOCKED");
  assert.ok(decision.reasons.length >= 4);
});

test("material price disagreement fails closed, agreement does not", () => {
  assert.equal(pricesDisagree(100, 102), true);
  assert.equal(pricesDisagree(100, 100.5), false);
  assert.equal(pricesDisagree(0, 100), true);
});

test("a lease is not stolen and a filled intent key is seen", () => {
  assert.equal(claimLease(1_000, "a", 5_000, "b").ok, false);
  assert.equal(claimLease(6_000, "a", 5_000, "b").ok, true);
  assert.equal(seenIntent(["paper:SOL:LONG:1"], "paper:SOL:LONG:1"), true);
  assert.equal(seenIntent(["paper:SOL:LONG:1"], "paper:SOL:SHORT:1"), false);
});
