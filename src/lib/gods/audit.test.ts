import assert from "node:assert/strict";
import test from "node:test";
import { cloudWriteDisposition, normalizeCloudPayload } from "./cloud-guard.ts";
import { closeMarket, emptyBook, feedStale, manualEntry, type Feed, type Position } from "./engine.ts";
import { paperPerformance } from "./desk-ops.ts";
import { liveExecutionDecision } from "./production.ts";
import { formatDeskTime, rangeStartInZone } from "./prefs.ts";
import { classifyHealth } from "./health.ts";

const settings = {
  entryThreshold: 74,
  maxLeverage: 3,
  maxCollateralPct: 10,
  maxDailyLossPct: 2,
  maxDrawdownPct: 6,
  maxPositions: 1,
  cooldownBars: 3,
  riskPerTradePct: 0.5,
};

test("a direct cloud payload cannot raise the leverage ceiling or keep a secret", () => {
  const payload = normalizeCloudPayload({
    book: JSON.stringify({
      cash: 10000,
      positions: [],
      intents: [{ environment: "MAINNET", signature: "signed", status: "FILLED", seed: "do-not-store" }],
    }),
    settings: JSON.stringify({ maxLeverage: 50, riskPerTradePct: 9, password: "nope" }),
    journal: "[]",
  });
  const stored = JSON.parse(payload.settings) as { maxLeverage: number; riskPerTradePct: number; password?: string };
  const book = JSON.parse(payload.book) as { intents: { environment: string; signature: null; status: string; seed?: string }[] };
  assert.equal(stored.maxLeverage, 3);
  assert.equal(stored.riskPerTradePct, 0.5);
  assert.equal(stored.password, undefined);
  assert.equal(book.intents[0].environment, "PAPER");
  assert.equal(book.intents[0].signature, null);
  assert.equal(book.intents[0].status, "SIMULATED");
  assert.equal(book.intents[0].seed, undefined);
});

test("a stale cloud revision is rejected and the first write is an insert", () => {
  assert.equal(cloudWriteDisposition(null, null), "insert");
  assert.equal(cloudWriteDisposition("2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z"), "update");
  assert.equal(cloudWriteDisposition("2026-01-01T00:00:00.000Z", "2026-01-01T00:00:01.000Z"), "stale");
  assert.equal(cloudWriteDisposition("2026-01-01T00:00:00.000Z", null), "stale");
});

test("duplicate close ids are counted once and a zero result is not a win", () => {
  const book = {
    ...emptyBook(1),
    journal: [
      { id: "same", ts: 10, kind: "CLOSE" as const, market: "SOL" as const, title: "Close", detail: "paper", pnlUsd: 5 },
      { id: "same", ts: 11, kind: "CLOSE" as const, market: "SOL" as const, title: "Close", detail: "copy", pnlUsd: 5 },
      { id: "flat", ts: 12, kind: "CLOSE" as const, market: "SOL" as const, title: "Close", detail: "flat", pnlUsd: 0 },
    ],
    curve: [],
  };
  const stats = paperPerformance(book, null);
  assert.equal(stats.closes, 2);
  assert.equal(stats.wins, 1);
  assert.equal(stats.losses, 0);
  assert.equal(stats.realizedInRange, 5);
});

test("emergency stop refuses a new paper entry and a stale mark refuses a close", () => {
  const now = 1_700_000_000_000;
  const candles = Array.from({ length: 70 }, (_, i) => ({
    t: now - (70 - i) * 60_000,
    o: 100,
    h: 101,
    l: 99,
    c: 100,
    v: 10,
  }));
  const feed: Feed = {
    market: "SOL",
    candles,
    mark: 100,
    fundingRate: null,
    fetchedAt: now,
    source: "test",
    fundingSource: "test",
    error: null,
  };
  const position: Position = {
    id: "p1",
    market: "SOL",
    side: "LONG",
    entry: 100,
    sizeUsd: 100,
    collateralUsd: 40,
    leverage: 2,
    stop: 98,
    takeProfit: 104,
    stopDistPct: 2,
    trail: null,
    openedAt: now,
    openedBar: now,
    strategy: "manual",
    signalScore: 80,
    openFeeUsd: 0.1,
    fundingUsd: 0,
    lastFundingAt: now,
  };
  const book = { ...emptyBook(now), positions: [position], cash: 9000 };
  const refused = manualEntry({
    book,
    phase: "EMERGENCY",
    settings,
    feed,
    feeds: [feed],
    now,
    side: "LONG",
  });
  assert.equal(refused.phase, "EMERGENCY");
  assert.equal(refused.book.positions.length, 1);
  assert.equal(refused.decision.action, "NO_TRADE");
  const stale = { ...feed, fetchedAt: now - 180_000 };
  assert.equal(feedStale(stale, now), "quote is stale");
  const frozen = closeMarket(book, [stale], "SOL", now, "Manual close");
  assert.equal(frozen.positions.length, 1);
  assert.equal(frozen.journal.at(-1)?.kind, "REJECT");
  const closed = closeMarket(book, [feed], "SOL", now, "Manual close");
  const twice = closeMarket(closed, [feed], "SOL", now, "Manual close");
  assert.equal(closed.positions.length, 0);
  assert.equal(twice.positions.length, 0);
  assert.equal(twice.journal.filter((event) => event.kind === "CLOSE").length, 1);
});

test("owner approval and a ready signer still cannot unlock live execution", () => {
  const decision = liveExecutionDecision({ environment: "MAINNET", signerReady: true, ownerApproved: true });
  assert.equal(decision.allow, false);
  assert.equal(decision.status, "BLOCKED");
});

test("a missing worker stays blocked and the health report has no credential field", () => {
  const health = classifyHealth({ dbOk: true, jupiterHttp: 200, workerRows: 0, commit: null, ref: null, signedIn: true });
  assert.equal(health.worker, "BLOCKED");
  assert.equal(health.mainnet, "BLOCKED");
  assert.equal("databaseUrl" in health, false);
  assert.equal("token" in health, false);
});

test("performance ranges follow the selected time zone midnight", () => {
  const afternoon = Date.parse("2026-01-15T15:00:00.000Z");
  const start = rangeStartInZone(afternoon, 7, "America/New_York");
  assert.equal(new Date(start).toISOString(), "2026-01-09T05:00:00.000Z");
  assert.match(formatDeskTime(afternoon, "America/New_York"), /Jan 15/);
  assert.match(formatDeskTime(afternoon, "UTC"), /Jan 15/);
});
