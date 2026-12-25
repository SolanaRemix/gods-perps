import assert from "node:assert/strict";
import test from "node:test";
import { emptyBook, type Book, type Candle, type Feed } from "./engine.ts";
import { compareWindows, paperPerformance } from "./desk-ops.ts";
import { classifyHealth } from "./health.ts";
import { clampPrefs, DEFAULT_PREFS } from "./prefs.ts";

test("prefs reject an unknown timezone and keep close confirmation on by default", () => {
  const prefs = clampPrefs({ timezone: "Mars/Olympus", confirmClose: false });
  assert.equal(prefs.timezone, DEFAULT_PREFS.timezone);
  assert.equal(prefs.confirmClose, false);
  assert.equal(clampPrefs(null).confirmClose, true);
});

test("paper performance uses close records and does not invent a profit factor without losses", () => {
  const book: Book = {
    ...emptyBook(1),
    fees: 3,
    fundingPaid: 1,
    journal: [
      { id: "a", ts: 10, kind: "CLOSE", market: "SOL", title: "Close", detail: "paper", pnlUsd: 12 },
      { id: "b", ts: 20, kind: "CLOSE", market: "SOL", title: "Close", detail: "paper", pnlUsd: -4 },
      { id: "c", ts: 5, kind: "OPEN", market: "SOL", title: "Open", detail: "ignored" },
    ],
    curve: [
      { t: 1, eq: 100 },
      { t: 2, eq: 80 },
    ],
  };
  const stats = paperPerformance(book, null);
  assert.equal(stats.closes, 2);
  assert.equal(stats.wins, 1);
  assert.equal(stats.losses, 1);
  assert.equal(stats.profitFactor, 3);
  assert.equal(stats.realizedInRange, 8);
  assert.ok(stats.maxDrawdownPct > 19);
  const recent = paperPerformance(book, 15);
  assert.equal(recent.closes, 1);
  assert.equal(recent.profitFactor, 0);
});

test("a short candle window cannot be split into a holdout", () => {
  const candles: Candle[] = Array.from({ length: 40 }, (_, i) => ({
    t: i * 900_000,
    o: 100,
    h: 101,
    l: 99,
    c: 100,
    v: 1,
  }));
  const feed: Feed = {
    market: "SOL",
    candles,
    mark: 100,
    fundingRate: null,
    fetchedAt: 1,
    source: "test",
    fundingSource: "test",
    error: null,
  };
  const split = compareWindows(feed, {
    entryThreshold: 74,
    maxLeverage: 2,
    maxCollateralPct: 10,
    maxDailyLossPct: 2,
    maxDrawdownPct: 6,
    maxPositions: 1,
    cooldownBars: 3,
    riskPerTradePct: 0.5,
  });
  assert.equal(split.ok, false);
});

test("health classification never reports a worker or mainnet as ready", () => {
  const health = classifyHealth({
    dbOk: true,
    jupiterHttp: 200,
    workerRows: 4,
    commit: "abc",
    ref: "main",
    signedIn: true,
  });
  assert.equal(health.worker, "BLOCKED");
  assert.equal(health.mainnet, "BLOCKED");
  assert.equal(health.testnet, "BLOCKED");
  assert.equal(health.signer, "ABSENT");
  assert.equal(health.jupiterRead, 200);
  assert.equal(health.database, "UP");
});
