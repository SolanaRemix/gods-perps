import { n as createMiddleware } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/production-DGO1MG54.js
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-C5Q-Tl1x.mjs").then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-z4c_3uw8.mjs");
	const { requireUserId } = await import("./verify.server-D-6__aL-.mjs");
	assertSameSiteRequest();
	return next({ context: { userId: await requireUserId(context.bearerToken) } });
});
var JUPITER_STATUS = {
	rest: "BLOCKED",
	chain: "BLOCKED",
	test: "BLOCKED",
	mainnet: "BLOCKED",
	signer: "BLOCKED",
	worker: "BLOCKED",
	evidence: "Perps HTTP docs are OpenAPI 0.0.1. On 2026-12-24, GET /v2/jlp-info returned 200 and GET /v2/market-stats required a mint. No write route was called. Jupiter publishes program PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu and that mainnet account is executable. This build does not pin an IDL, derive a position, or submit a transaction.",
	slots: "User docs updated 2026-12-21 say six JLP positions, one per SOL, ETH, and BTC side. The same vendor's agent skill says nine slots. Neither count was read from a position account here.",
	workerNote: "This app deploys as a request/response service. A browser timer is not a cloud worker, and no durable queue process is running."
};
function resolveEnvironment(requested) {
	if (requested == null || requested === "" || requested === "PAPER") return {
		environment: "PAPER",
		refused: null
	};
	return {
		environment: "PAPER",
		refused: `A request for ${String(requested)} cannot change the server environment.`
	};
}
function liveExecutionDecision(input) {
	const reasons = [
		"Jupiter Perps has no verified REST execution API in the current official docs.",
		"No current program id or instruction layout is pinned in this build.",
		"No KMS, HSM, or audited delegated signer is configured.",
		"Mainnet execution stays locked."
	];
	if (input.environment !== "PAPER") reasons.unshift("The client cannot select a live environment.");
	if (!input.signerReady) reasons.push("Server signer is absent.");
	if (!input.ownerApproved) reasons.push("The owner has not approved a live pilot.");
	return {
		allow: false,
		status: "BLOCKED",
		reasons
	};
}
function pricesDisagree(left, right, tolerance = .015) {
	if (!(left > 0) || !(right > 0) || !Number.isFinite(left) || !Number.isFinite(right)) return true;
	return Math.abs(left - right) / left > tolerance;
}
export { resolveEnvironment as a, pricesDisagree as i, authMiddleware as n, liveExecutionDecision as r, JUPITER_STATUS as t };
