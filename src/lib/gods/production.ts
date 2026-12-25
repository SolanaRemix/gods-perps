export type TradingEnvironment = "PAPER" | "TEST" | "MAINNET";

export const JUPITER_STATUS = {
  rest: "BLOCKED" as const,
  chain: "BLOCKED" as const,
  test: "BLOCKED" as const,
  mainnet: "BLOCKED" as const,
  signer: "BLOCKED" as const,
  worker: "BLOCKED" as const,
  evidence:
    "Perps HTTP docs are OpenAPI 0.0.1. On 2026-12-24, GET /v2/jlp-info returned 200 and GET /v2/market-stats required a mint. No write route was called. Jupiter publishes program PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu and that mainnet account is executable. This build does not pin an IDL, derive a position, or submit a transaction.",
  slots:
    "User docs updated 2026-12-21 say six JLP positions, one per SOL, ETH, and BTC side. The same vendor's agent skill says nine slots. Neither count was read from a position account here.",
  workerNote:
    "This app deploys as a request/response service. A browser timer is not a cloud worker, and no durable queue process is running.",
};

export function resolveEnvironment(requested: unknown): { environment: "PAPER"; refused: string | null } {
  if (requested == null || requested === "" || requested === "PAPER") {
    return { environment: "PAPER", refused: null };
  }
  return {
    environment: "PAPER",
    refused: `A request for ${String(requested)} cannot change the server environment.`,
  };
}

export function liveExecutionDecision(input: {
  environment: unknown;
  signerReady: boolean;
  ownerApproved: boolean;
}): { allow: false; status: "BLOCKED"; reasons: string[] } {
  const reasons = [
    "Jupiter Perps has no verified REST execution API in the current official docs.",
    "No current program id or instruction layout is pinned in this build.",
    "No KMS, HSM, or audited delegated signer is configured.",
    "Mainnet execution stays locked.",
  ];
  if (input.environment !== "PAPER") reasons.unshift("The client cannot select a live environment.");
  if (!input.signerReady) reasons.push("Server signer is absent.");
  if (!input.ownerApproved) reasons.push("The owner has not approved a live pilot.");
  return { allow: false, status: "BLOCKED", reasons };
}

export function pricesDisagree(left: number, right: number, tolerance = 0.015): boolean {
  if (!(left > 0) || !(right > 0) || !Number.isFinite(left) || !Number.isFinite(right)) return true;
  return Math.abs(left - right) / left > tolerance;
}

export function claimLease(
  now: number,
  heldBy: string | null,
  leaseUntil: number,
  worker: string,
): { ok: boolean; reason: string } {
  if (heldBy && heldBy !== worker && leaseUntil > now) return { ok: false, reason: "lease held by another worker" };
  return { ok: true, reason: "lease available" };
}

export function seenIntent(keys: readonly string[], key: string): boolean {
  return keys.includes(key);
}
