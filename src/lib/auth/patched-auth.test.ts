import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins";
import { pgliteDialect } from "./pglite-dialect.ts";

const origin = "http://127.0.0.1:3000";

async function testAuth() {
  const db = new PGlite();
  await db.exec(readFileSync(new URL("../../../migrations/0001_auth.sql", import.meta.url), "utf8"));
  return {
    db,
    auth: betterAuth({
      secret: "0123456789abcdef0123456789abcdef",
      baseURL: origin,
      trustedOrigins: [origin],
      database: { dialect: pgliteDialect(async () => db), type: "postgres" },
      emailAndPassword: { enabled: true },
      rateLimit: { enabled: true, window: 60, max: 3 },
      plugins: [genericOAuth({ config: [] })],
    }),
  };
}

test("Better Auth 1.7 keeps the existing schema, session, and memory rate limit", async () => {
  const { db, auth } = await testAuth();
  assert.equal(typeof auth.api.signInSocial, "function");
  assert.equal("signInWithOAuth2" in auth.api, false);

  const signup = await auth.handler(
    new Request(`${origin}/api/auth/sign-up/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ email: "pilot@example.com", password: "password-1234", name: "Pilot" }),
    }),
  );
  assert.equal(signup.status, 200);
  const cookie = signup.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie?.includes("session_token"));

  const session = await auth.handler(
    new Request(`${origin}/api/auth/get-session`, { headers: { cookie: cookie ?? "", origin } }),
  );
  assert.equal(session.status, 200);
  const body = (await session.json()) as { user?: { email?: string } };
  assert.equal(body.user?.email, "pilot@example.com");

  const codes: number[] = [];
  for (let i = 0; i < 5; i += 1) {
    const res = await auth.handler(
      new Request(`${origin}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ email: "pilot@example.com", password: "wrong-password" }),
      }),
    );
    codes.push(res.status);
    await res.arrayBuffer();
  }
  assert.deepEqual(codes.slice(0, 3), [401, 401, 401]);
  assert.ok(codes.slice(3).every((code) => code === 429));

  const tables = await db.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public'",
  );
  const names = tables.rows.map((row) => row.tablename).sort();
  assert.deepEqual(names, ["account", "session", "user", "verification"]);
});
