import assert from "node:assert/strict";
import test from "node:test";
import { publicBuildVersion } from "./build-version.ts";

test("a Vercel git SHA and ref are exposed and nothing else is", () => {
  const body = publicBuildVersion({
    VERCEL_GIT_COMMIT_SHA: "c70bdf625f62a0e94ec3f5f32df561a24cc41be5",
    VERCEL_GIT_COMMIT_REF: "feat/jupiter-perps-production",
    DATABASE_URL: "postgres://user:secret@localhost/db",
    BETTER_AUTH_SECRET: "secret",
  });
  assert.deepEqual(body, {
    commit: "c70bdf625f62a0e94ec3f5f32df561a24cc41be5",
    ref: "feat/jupiter-perps-production",
  });
  assert.equal(JSON.stringify(body).includes("secret"), false);
});

test("missing or malformed provenance is null", () => {
  assert.deepEqual(publicBuildVersion({}), { commit: null, ref: null });
  assert.equal(publicBuildVersion({ VERCEL_GIT_COMMIT_SHA: "not a sha" }).commit, null);
  assert.equal(publicBuildVersion({ VERCEL_GIT_COMMIT_REF: "refs/heads/main?token=1" }).ref, null);
});
