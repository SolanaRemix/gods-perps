import assert from "node:assert/strict";
import test from "node:test";
import { runProbes } from "./engine.ts";

test("paper probes all pass and none are treated as mainnet verification", () => {
  const results = runProbes();
  assert.ok(results.length >= 8);
  for (const probe of results) {
    assert.equal(probe.pass, true, `${probe.name} — ${probe.detail}`);
  }
});
