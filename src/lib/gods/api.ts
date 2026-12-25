import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Candle, Feed, MarketId } from "./engine";
import { pricesDisagree, liveExecutionDecision, resolveEnvironment } from "./production";
import { publicBuildVersion } from "@/lib/build-version";
import { classifyHealth } from "./health";
import { clampPrefs } from "./prefs";
import { cloudWriteDisposition, normalizeCloudPayload } from "./cloud-guard";

type Spec = { market: MarketId; coinbase: string; kraken: string; okx: string };

const SPECS: Spec[] = [
  { market: "SOL", coinbase: "SOL-USD", kraken: "SOLUSD", okx: "SOL-USDT-SWAP" },
  { market: "BTC", coinbase: "BTC-USD", kraken: "XBTUSD", okx: "BTC-USDT-SWAP" },
  { market: "ETH", coinbase: "ETH-USD", kraken: "ETHUSD", okx: "ETH-USDT-SWAP" },
];

type Bundle = { markets: Feed[]; note: string; fetchedAt: number };

let cache: { at: number; data: Bundle } | null = null;

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function fromCoinbase(raw: unknown): Candle[] | null {
  if (!Array.isArray(raw)) return null;
  const candles: Candle[] = [];
  for (const row of raw) {
    if (!Array.isArray(row) || row.length < 6) continue;
    const time = Number(row[0]);
    const low = Number(row[1]);
    const high = Number(row[2]);
    const open = Number(row[3]);
    const close = Number(row[4]);
    const volume = Number(row[5]);
    if (![time, low, high, open, close].every(Number.isFinite)) continue;
    candles.push({
      t: time < 1e12 ? time * 1000 : time,
      o: open,
      h: high,
      l: low,
      c: close,
      v: Number.isFinite(volume) ? volume : 0,
    });
  }
  candles.sort((a, b) => a.t - b.t);
  return candles.length >= 60 ? candles.slice(-200) : null;
}

function fromKraken(raw: unknown): Candle[] | null {
  if (!raw || typeof raw !== "object") return null;
  const result = (raw as { result?: Record<string, unknown> }).result;
  if (!result) return null;
  const rows = Object.values(result).find((value) => Array.isArray(value));
  if (!Array.isArray(rows)) return null;
  const candles: Candle[] = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 7) continue;
    const time = Number(row[0]);
    const open = Number(row[1]);
    const high = Number(row[2]);
    const low = Number(row[3]);
    const close = Number(row[4]);
    const volume = Number(row[6]);
    if (![time, open, high, low, close].every(Number.isFinite)) continue;
    candles.push({
      t: time < 1e12 ? time * 1000 : time,
      o: open,
      h: high,
      l: low,
      c: close,
      v: Number.isFinite(volume) ? volume : 0,
    });
  }
  candles.sort((a, b) => a.t - b.t);
  return candles.length >= 60 ? candles.slice(-200) : null;
}

async function loadCandles(spec: Spec): Promise<{ candles: Candle[]; source: string; disagree: string | null }> {
  const [coinbase, kraken] = await Promise.all([
    getJson(`https://api.exchange.coinbase.com/products/${spec.coinbase}/candles?granularity=900`)
      .then(fromCoinbase)
      .catch(() => null),
    getJson(`https://api.kraken.com/0/public/OHLC?pair=${spec.kraken}&interval=15`)
      .then(fromKraken)
      .catch(() => null),
  ]);
  if (coinbase && kraken) {
    const left = coinbase[coinbase.length - 1]?.c ?? 0;
    const right = kraken[kraken.length - 1]?.c ?? 0;
    if (pricesDisagree(left, right)) {
      return {
        candles: coinbase,
        source: "Coinbase and Kraken",
        disagree: `Coinbase ${left} and Kraken ${right} differ by more than 1.5%. Entries stay closed.`,
      };
    }
    return { candles: coinbase, source: "Coinbase spot 15m, Kraken agrees", disagree: null };
  }
  if (coinbase) return { candles: coinbase, source: "Coinbase spot 15m", disagree: null };
  if (kraken) return { candles: kraken, source: "Kraken spot 15m", disagree: null };
  throw new Error("candle feed unavailable");
}

async function loadFunding(spec: Spec): Promise<{ rate: number | null; source: string }> {
  try {
    const raw = await getJson(`https://www.okx.com/api/v5/public/funding-rate?instId=${spec.okx}`);
    const rate = Number((raw as { data?: { fundingRate?: string }[] }).data?.[0]?.fundingRate);
    if (Number.isFinite(rate)) return { rate, source: "OKX USDT-perp funding proxy" };
  } catch {
    // unavailable
  }
  return { rate: null, source: "funding proxy unavailable" };
}

async function loadOne(spec: Spec, now: number): Promise<Feed> {
  try {
    const [{ candles, source, disagree }, funding] = await Promise.all([loadCandles(spec), loadFunding(spec)]);
    const mark = candles[candles.length - 1]?.c ?? null;
    return {
      market: spec.market,
      candles,
      mark,
      fundingRate: funding.rate,
      fetchedAt: now,
      source,
      fundingSource: funding.source,
      error: disagree,
    };
  } catch (error) {
    return {
      market: spec.market,
      candles: [],
      mark: null,
      fundingRate: null,
      fetchedAt: now,
      source: "unavailable",
      fundingSource: "unavailable",
      error: error instanceof Error ? error.message : "feed failed",
    };
  }
}

export const loadMarkets = createServerFn({ method: "POST" }).handler(async (): Promise<Bundle> => {
  const now = Date.now();
  if (cache && now - cache.at < 20_000) return cache.data;
  const markets = await Promise.all(SPECS.map((spec) => loadOne(spec, now)));
  const data: Bundle = {
    markets,
    fetchedAt: now,
    note: "Spot candles are a research feed. A second venue is compared when both answer. They are not Jupiter oracle prices.",
  };
  cache = { at: now, data };
  return data;
});

const lastAi = new Map<string, number>();

export const interpretDesk = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { snapshot: string }) => {
    if (!input || typeof input.snapshot !== "string" || input.snapshot.length < 20 || input.snapshot.length > 6000) {
      throw new Error("Snapshot rejected");
    }
    return { snapshot: input.snapshot };
  })
  .handler(async ({ data, context }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "AI read is unavailable in this environment." };
    const prev = lastAi.get(context.userId) ?? 0;
    if (Date.now() - prev < 20_000) {
      return { ok: false as const, error: "Wait a few seconds before another read." };
    }
    lastAi.set(context.userId, Date.now());
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 280,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You interpret a paper trading desk. You cannot place trades, size risk, or authorize signatures. The deterministic risk engine is the only permission layer. Under 120 words. No profit promises. Mention that prices are not the Jupiter oracle. If the score is inside the no-trade band, say no trade.",
          },
          { role: "user", content: data.snapshot },
        ],
      }),
    });
    if (!res.ok) return { ok: false as const, error: `AI read failed (${res.status}).` };
    const body = (await res.json()) as {
      choices?: { message?: { content?: unknown } }[];
    };
    const content = body.choices?.[0]?.message?.content;
    const text =
      typeof content === "string"
        ? content
        : Array.isArray(content)
          ? content.map((part) => (typeof part === "string" ? part : "")).join("")
          : "";
    if (!text.trim()) return { ok: false as const, error: "AI read came back empty." };
    return { ok: true as const, text: text.trim() };
  });

type CloudRow = { book: string; settings: string; journal: string; updated_at: string };

function asPayload(input: { book: string; settings: string; journal: string; expectedUpdatedAt?: string | null }) {
  return normalizeCloudPayload(input);
}

export const pushCloudBook = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(asPayload)
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const existing = await sql<{ updated_at: string }>`select updated_at::text as updated_at from gods_cloud where user_id = ${context.userId}`;
    const current = existing[0]?.updated_at ?? null;
    const disposition = cloudWriteDisposition(current, data.expectedUpdatedAt);
    if (disposition === "stale") return { ok: false as const, error: "STALE" as const, settings: data.settings };
    if (disposition === "insert") {
      const inserted = await sql<{ updated_at: string }>`insert into gods_cloud (user_id, book, settings, journal, updated_at)
        values (${context.userId}, ${data.book}, ${data.settings}, ${data.journal}, now())
        on conflict (user_id) do nothing
        returning updated_at::text as updated_at`;
      if (!inserted[0]) return { ok: false as const, error: "STALE" as const, settings: data.settings };
      return { ok: true as const, settings: data.settings, updatedAt: inserted[0].updated_at };
    }
    const updated = await sql<{ updated_at: string }>`update gods_cloud
      set book = ${data.book}, settings = ${data.settings}, journal = ${data.journal}, updated_at = now()
      where user_id = ${context.userId} and updated_at::text = ${data.expectedUpdatedAt}
      returning updated_at::text as updated_at`;
    if (!updated[0]) return { ok: false as const, error: "STALE" as const, settings: data.settings };
    return { ok: true as const, settings: data.settings, updatedAt: updated[0].updated_at };
  });

export const pullCloudBook = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<CloudRow>`select book, settings, journal, updated_at::text as updated_at
      from gods_cloud where user_id = ${context.userId}`;
    const row = rows[0];
    if (!row) return { ok: true as const, empty: true as const };
    return { ok: true as const, empty: false as const, book: row.book, settings: row.settings, journal: row.journal, updatedAt: String(row.updated_at) };
  });

export const refuseLiveTrade = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { environment?: string; idempotencyKey?: string }) => {
    const key = input?.idempotencyKey;
    if (typeof key !== "string" || key.length < 8 || key.length > 80) throw new Error("Idempotency key rejected");
    return { environment: typeof input.environment === "string" ? input.environment.slice(0, 32) : "MAINNET", idempotencyKey: key };
  })
  .handler(async ({ data, context }) => {
    const resolved = resolveEnvironment(data.environment);
    const decision = liveExecutionDecision({
      environment: data.environment,
      signerReady: false,
      ownerApproved: false,
    });
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const reason = decision.reasons.join(" ");
    const jobId = `job-${context.userId.slice(0, 16)}-${data.idempotencyKey}`.slice(0, 160);
    await sql`insert into gods_execution_jobs (id, user_id, environment, idempotency_key, status, reason)
      values (${jobId}, ${context.userId}, ${"PAPER"}, ${data.idempotencyKey}, ${"BLOCKED"}, ${reason})
      on conflict (user_id, idempotency_key) do update set reason = gods_execution_jobs.reason`;
    await sql`insert into gods_audit_events (id, user_id, environment, kind, detail)
      values (${`audit-${jobId}`}, ${context.userId}, ${"PAPER"}, ${"LIVE_REFUSED"}, ${reason})
      on conflict (id) do nothing`;
    await sql`insert into gods_risk_assessments (id, user_id, environment, verdict, detail)
      values (${`risk-${jobId}`}, ${context.userId}, ${"PAPER"}, ${"REJECTED"}, ${reason})
      on conflict (id) do nothing`;
    return {
      ok: false as const,
      status: decision.status,
      environment: resolved.environment,
      ignored: resolved.refused,
      reasons: decision.reasons,
    };
  });

export const saveDeskPrefs = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => {
    const prefs = clampPrefs(input);
    const limits = JSON.stringify(prefs);
    if (limits.length > 500) throw new Error("Preferences rejected");
    return prefs;
  })
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const id = `prefs-${context.userId}`.slice(0, 160);
    const limits = JSON.stringify(data);
    await sql`insert into gods_trading_profiles (id, user_id, name, limits)
      values (${id}, ${context.userId}, ${"desk-prefs"}, ${limits})
      on conflict (id) do update set limits = excluded.limits, name = excluded.name`;
    await sql`insert into gods_audit_events (id, user_id, environment, kind, detail)
      values (${`prefs-${context.userId.slice(0, 24)}-${crypto.randomUUID()}`}, ${context.userId}, ${"PAPER"}, ${"PREFS_SAVED"}, ${limits})`;
    return { ok: true as const, prefs: data };
  });

export const loadDeskPrefs = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const id = `prefs-${context.userId}`.slice(0, 160);
    const rows = await sql<{ limits: string }>`select limits from gods_trading_profiles where id = ${id} and user_id = ${context.userId}`;
    if (!rows[0]) return { ok: true as const, empty: true as const };
    return { ok: true as const, empty: false as const, prefs: clampPrefs(JSON.parse(rows[0].limits)) };
  });

export const readDeskHealth = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    let dbOk = false;
    let workerRows = 0;
    try {
      await sql`select 1 as ok`;
      dbOk = true;
    } catch {
      dbOk = false;
    }
    if (dbOk) {
      try {
        const beats = await sql<{ n: number }>`select count(*)::int as n from gods_worker_heartbeats`;
        workerRows = Number(beats[0]?.n ?? 0);
      } catch {
        workerRows = 0;
      }
    }
    let jupiterHttp: number | null = null;
    try {
      const res = await fetch("https://perps-api.jup.ag/v2/jlp-info", {
        signal: AbortSignal.timeout(6000),
        headers: { accept: "application/json" },
      });
      jupiterHttp = res.status;
    } catch {
      jupiterHttp = null;
    }
    const version = publicBuildVersion(process.env);
    return {
      ok: true as const,
      health: classifyHealth({
        dbOk,
        jupiterHttp,
        workerRows,
        commit: version.commit,
        ref: version.ref,
        signedIn: Boolean(context.userId),
      }),
    };
  });

