export type MarketId = "SOL" | "BTC" | "ETH";
export type Side = "LONG" | "SHORT";
export type Phase = "DISARMED" | "SCANNING" | "PAUSED" | "MONITORING" | "EMERGENCY";

export type Candle = {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
};

export type Feed = {
  market: MarketId;
  candles: Candle[];
  mark: number | null;
  fundingRate: number | null;
  fetchedAt: number;
  source: string;
  fundingSource: string;
  error: string | null;
};

export type ComponentScores = {
  trend: number;
  momentum: number;
  volume: number;
  structure: number;
  volatility: number;
  liquidity: number;
  funding: number;
};

export type Votes = {
  trend: -1 | 0 | 1;
  momentum: -1 | 0 | 1;
  breakout: -1 | 0 | 1;
  meanReversion: -1 | 0 | 1;
  volatility: "CLEAR" | "STAND_DOWN";
};

export type Analysis = {
  ok: boolean;
  stale: boolean;
  reasons: string[];
  mark: number;
  atr: number;
  atrPct: number;
  rsi: number;
  ema9: number;
  ema21: number;
  ema55: number;
  vwap: number;
  macdHist: number;
  scores: ComponentScores;
  composite: number;
  votes: Votes;
  regime: "TREND" | "RANGE" | "VOLATILE" | "THIN";
  bar: number;
};

export type Settings = {
  entryThreshold: number;
  maxLeverage: number;
  maxCollateralPct: number;
  maxDailyLossPct: number;
  maxDrawdownPct: number;
  maxPositions: number;
  cooldownBars: number;
  riskPerTradePct: number;
};

export type JournalKind = "SCAN" | "OPEN" | "CLOSE" | "REJECT" | "RISK" | "SYSTEM";

export type JournalEvent = {
  id: string;
  ts: number;
  kind: JournalKind;
  market: MarketId | "BOOK";
  title: string;
  detail: string;
  pnlUsd?: number;
};

export type Position = {
  id: string;
  market: MarketId;
  side: Side;
  entry: number;
  sizeUsd: number;
  collateralUsd: number;
  leverage: number;
  stop: number;
  takeProfit: number;
  stopDistPct: number;
  trail: number | null;
  openedAt: number;
  openedBar: number;
  strategy: string;
  signalScore: number;
  openFeeUsd: number;
  fundingUsd: number;
  lastFundingAt: number;
};

export type TradeIntent = {
  key: string;
  ts: number;
  environment: "PAPER";
  market: MarketId;
  side: Side;
  strategy: string;
  strategyVersion: string;
  riskRef: string;
  fingerprint: string;
  signature: null;
  status: "SIMULATED" | "REJECTED";
  readback: "PAPER_BOOK";
  detail: string;
};

export type Book = {
  cash: number;
  realized: number;
  fees: number;
  fundingPaid: number;
  dayStartEquity: number;
  dayKey: string;
  peakEquity: number;
  positions: Position[];
  lastCloseBar: Partial<Record<MarketId, number>>;
  journal: JournalEvent[];
  curve: { t: number; eq: number }[];
  intents: TradeIntent[];
};

export type OrderPlan = {
  side: Side;
  entry: number;
  sizeUsd: number;
  collateralUsd: number;
  leverage: number;
  stop: number;
  takeProfit: number;
  stopDistPct: number;
  openFeeUsd: number;
  strategy: string;
  strategyVersion: string;
};

export type Decision = {
  market: MarketId;
  action: "NO_TRADE" | "OPEN" | "HOLD" | "CLOSE";
  side: Side | null;
  score: number;
  reasons: string[];
  analysis: Analysis | null;
  order: OrderPlan | null;
};

export const BAR_MS = 15 * 60 * 1000;
export const OPEN_FEE_BPS = 6;
export const CLOSE_FEE_BPS = 6;
export const SLIP_BPS = 4;
export const PAPER_START = 10_000;
export const STRATEGY_VERSION = "balanced-v1.0";
export const SESSION_MS = 12 * 60 * 60 * 1000;

export type PaperSession = {
  id: string;
  authorizedAt: number;
  expiresAt: number;
  revokedAt: number | null;
};

export function sessionActive(session: PaperSession | null | undefined, now = Date.now()): boolean {
  if (!session || session.revokedAt != null) return false;
  return now < session.expiresAt;
}

export const BALANCED = {
  name: "Balanced",
  riskPerTradePct: 0.5,
  maxDailyLossPct: 2,
  maxDrawdownPct: 6,
  maxLeverage: 3,
  note: "Pilot engineering profile. Not a forecast and not a promise of profit.",
} as const;

export const WEIGHTS = {
  trend: 0.25,
  momentum: 0.2,
  volume: 0.15,
  structure: 0.15,
  volatility: 0.1,
  liquidity: 0.1,
  funding: 0.05,
} as const;

export const HARD = {
  entryThreshold: { min: 64, max: 88 },
  maxLeverage: { min: 1.1, max: BALANCED.maxLeverage },
  maxCollateralPct: { min: 5, max: 15 },
  maxDailyLossPct: { min: 1, max: BALANCED.maxDailyLossPct },
  maxDrawdownPct: { min: 4, max: BALANCED.maxDrawdownPct },
  maxPositions: { min: 1, max: 2 },
  cooldownBars: { min: 2, max: 8 },
  riskPerTradePct: { min: 0.25, max: BALANCED.riskPerTradePct },
} as const;

export const DEFAULT_SETTINGS: Settings = {
  entryThreshold: 74,
  maxLeverage: BALANCED.maxLeverage,
  maxCollateralPct: 10,
  maxDailyLossPct: BALANCED.maxDailyLossPct,
  maxDrawdownPct: BALANCED.maxDrawdownPct,
  maxPositions: 1,
  cooldownBars: 3,
  riskPerTradePct: BALANCED.riskPerTradePct,
};

export const ASSUMPTIONS = {
  prices:
    "15-minute candles from Coinbase, checked against Kraken when both respond. This is not the Jupiter perps oracle.",
  funding:
    "Funding is the OKX USDT-perp 8-hour rate, used only as a holding-cost proxy. It is not Jupiter borrow interest.",
  fees: `Paper fills assume ${OPEN_FEE_BPS} bps open, ${CLOSE_FEE_BPS} bps close, and ${SLIP_BPS} bps slippage. Not a live Jupiter schedule.`,
  slots:
    "Jupiter user docs (2026-12-21) say six positions, one per SOL, ETH, and BTC side. An official agent skill says nine. This desk has not read a position account and allows one paper position by default.",
  session:
    "A paper session lasts 12 hours in this browser, then new entries stop. Stops can still run. There is no unattended cloud worker and no mainnet signer.",
  layers:
    "The Perps HTTP API is published as OpenAPI 0.0.1. This build does not call its write routes and does not submit an on-chain instruction.",
};

export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

export function clampSettings(input: Partial<Settings> | null | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(input ?? {}) };
  return {
    entryThreshold: clamp(num(s.entryThreshold, 74), HARD.entryThreshold.min, HARD.entryThreshold.max),
    maxLeverage: clamp(num(s.maxLeverage, BALANCED.maxLeverage), HARD.maxLeverage.min, HARD.maxLeverage.max),
    maxCollateralPct: clamp(num(s.maxCollateralPct, 10), HARD.maxCollateralPct.min, HARD.maxCollateralPct.max),
    maxDailyLossPct: clamp(num(s.maxDailyLossPct, BALANCED.maxDailyLossPct), HARD.maxDailyLossPct.min, HARD.maxDailyLossPct.max),
    maxDrawdownPct: clamp(num(s.maxDrawdownPct, BALANCED.maxDrawdownPct), HARD.maxDrawdownPct.min, HARD.maxDrawdownPct.max),
    maxPositions: Math.round(clamp(num(s.maxPositions, 1), HARD.maxPositions.min, HARD.maxPositions.max)),
    cooldownBars: Math.round(clamp(num(s.cooldownBars, 3), HARD.cooldownBars.min, HARD.cooldownBars.max)),
    riskPerTradePct: clamp(num(s.riskPerTradePct, BALANCED.riskPerTradePct), HARD.riskPerTradePct.min, HARD.riskPerTradePct.max),
  };
}

function num(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function emptyBook(now = 0): Book {
  return {
    cash: PAPER_START,
    realized: 0,
    fees: 0,
    fundingPaid: 0,
    dayStartEquity: PAPER_START,
    dayKey: dayKey(now),
    peakEquity: PAPER_START,
    positions: [],
    lastCloseBar: {},
    journal: [],
    curve: [{ t: now, eq: PAPER_START }],
    intents: [],
  };
}

export function dayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function emaSeries(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  let prev = values[0] ?? 0;
  for (let i = 0; i < values.length; i++) {
    prev = i === 0 ? values[i] : values[i] * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

export function rsi(values: number[], period = 14): number | null {
  if (values.length < period + 1) return null;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) gain += d;
    else loss -= d;
  }
  let avgG = gain / period;
  let avgL = loss / period;
  for (let i = period + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    avgG = (avgG * (period - 1) + (d > 0 ? d : 0)) / period;
    avgL = (avgL * (period - 1) + (d < 0 ? -d : 0)) / period;
  }
  if (avgL === 0) return 100;
  return 100 - 100 / (1 + avgG / avgL);
}

export function atr(candles: Candle[], period = 14): number | null {
  if (candles.length < period + 1) return null;
  const trs: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const p = candles[i - 1];
    trs.push(Math.max(c.h - c.l, Math.abs(c.h - p.c), Math.abs(c.l - p.c)));
  }
  let a = 0;
  for (let i = 0; i < period; i++) a += trs[i];
  a /= period;
  for (let i = period; i < trs.length; i++) a = (a * (period - 1) + trs[i]) / period;
  return a;
}

export function macdHist(values: number[]): number | null {
  if (values.length < 40) return null;
  const fast = emaSeries(values, 12);
  const slow = emaSeries(values, 26);
  const line = values.map((_, i) => fast[i] - slow[i]);
  const signal = emaSeries(line, 9);
  return line[line.length - 1] - signal[signal.length - 1];
}

export function vwap(candles: Candle[]): number | null {
  const slice = candles.slice(-48);
  let pv = 0;
  let vol = 0;
  for (const c of slice) {
    const typical = (c.h + c.l + c.c) / 3;
    pv += typical * c.v;
    vol += c.v;
  }
  if (vol <= 0) return null;
  return pv / vol;
}

export function feedStale(feed: Feed | undefined, now: number): string | null {
  if (!feed) return "no market feed";
  if (feed.error) return feed.error;
  if (!feed.mark || feed.mark <= 0) return "mark missing";
  if (feed.candles.length < 60) return "not enough candles";
  if (now - feed.fetchedAt > 120_000) return "quote is stale";
  const last = feed.candles[feed.candles.length - 1];
  if (now - last.t > 25 * 60 * 1000) return "candles are stale";
  return null;
}

export function analyze(feed: Feed, now: number): Analysis {
  const staleReason = feedStale(feed, now);
  const closes = feed.candles.map((c) => c.c);
  const mark = feed.mark ?? closes[closes.length - 1] ?? 0;
  const atrValue = atr(feed.candles) ?? 0;
  const atrPct = mark > 0 ? atrValue / mark : 0;
  const ema9 = emaSeries(closes, 9).at(-1) ?? mark;
  const ema21 = emaSeries(closes, 21).at(-1) ?? mark;
  const ema55 = emaSeries(closes, 55).at(-1) ?? mark;
  const rsiValue = rsi(closes) ?? 50;
  const hist = macdHist(closes) ?? 0;
  const vwapValue = vwap(feed.candles) ?? mark;
  const last = feed.candles[feed.candles.length - 1];
  const bar = last?.t ?? 0;

  let trend = 0;
  if (ema9 > ema21 && ema21 > ema55) trend = 1;
  else if (ema9 < ema21 && ema21 < ema55) trend = -1;
  else if (atrValue > 0) trend = clamp((ema9 - ema21) / atrValue, -0.45, 0.45);

  let rsiScore = clamp((rsiValue - 50) / 18, -1, 1);
  const extreme = rsiValue > 78 || rsiValue < 22;
  const extremeAgrees = (rsiValue > 78 && trend > 0.5) || (rsiValue < 22 && trend < -0.5);
  if (extreme && !extremeAgrees) rsiScore *= 0.35;
  const macdScore = hist > 0 ? 1 : hist < 0 ? -1 : 0;
  const momentum = clamp(0.6 * rsiScore + 0.4 * macdScore, -1, 1);

  const volSlice = feed.candles.slice(-21);
  const lastVol = volSlice[volSlice.length - 1]?.v ?? 0;
  const prevVols = volSlice.slice(0, -1);
  const volSma = prevVols.reduce((a, c) => a + c.v, 0) / Math.max(1, prevVols.length);
  const barDir = last ? Math.sign(last.c - last.o) || Math.sign(trend) : 0;
  const ratio = volSma > 0 ? lastVol / volSma : 1;
  const volume = barDir * clamp((ratio - 0.75) / 1.1, 0, 1);

  const structure = structureScore(feed.candles);

  const standDown = atrPct > 0.04 || atrPct < 0.0012 || !Number.isFinite(atrPct);
  const volatility = standDown ? 0 : Math.sign(trend) * 0.55;

  const rangePct = last && last.c > 0 ? (last.h - last.l) / last.c : 0;
  const poorFill = atrPct > 0 && rangePct > atrPct * 3.2;
  const liquidity = poorFill || standDown ? 0 : Math.sign(trend) * 0.7;

  const fundingScore =
    feed.fundingRate == null ? 0 : clamp(-feed.fundingRate / 0.0004, -1, 1);

  const scores: ComponentScores = {
    trend,
    momentum,
    volume,
    structure,
    volatility,
    liquidity,
    funding: fundingScore,
  };
  const weighted =
    WEIGHTS.trend * trend +
    WEIGHTS.momentum * momentum +
    WEIGHTS.volume * volume +
    WEIGHTS.structure * structure +
    WEIGHTS.volatility * volatility +
    WEIGHTS.liquidity * liquidity +
    WEIGHTS.funding * fundingScore;
  const composite = Math.round(clamp(weighted, -1, 1) * 100);

  const prior = feed.candles.slice(-21, -1);
  const priorHigh = prior.reduce((m, c) => Math.max(m, c.h), -Infinity);
  const priorLow = prior.reduce((m, c) => Math.min(m, c.l), Infinity);
  const breakout: -1 | 0 | 1 =
    last && last.c > priorHigh && ratio > 1 ? 1 : last && last.c < priorLow && ratio > 1 ? -1 : 0;
  const meanReversion: -1 | 0 | 1 =
    rsiValue < 28 && trend > -0.8 ? 1 : rsiValue > 72 && trend < 0.8 ? -1 : 0;

  const votes: Votes = {
    trend: Math.abs(trend) > 0.6 ? (trend > 0 ? 1 : -1) : 0,
    momentum: Math.abs(momentum) > 0.4 ? (momentum > 0 ? 1 : -1) : 0,
    breakout,
    meanReversion,
    volatility: standDown ? "STAND_DOWN" : "CLEAR",
  };

  const regime: Analysis["regime"] = standDown
    ? atrPct > 0.04
      ? "VOLATILE"
      : "THIN"
    : Math.abs(trend) > 0.6
      ? "TREND"
      : "RANGE";

  const reasons: string[] = [];
  if (staleReason) reasons.push(staleReason);
  if (standDown) reasons.push(regime === "VOLATILE" ? "volatility outside the desk band" : "range too thin to pay the costs");
  if (feed.fundingRate == null) reasons.push("funding proxy unavailable — holding cost not scored");

  return {
    ok: !staleReason && !standDown,
    stale: Boolean(staleReason),
    reasons,
    mark,
    atr: atrValue,
    atrPct,
    rsi: rsiValue,
    ema9,
    ema21,
    ema55,
    vwap: vwapValue,
    macdHist: hist,
    scores,
    composite,
    votes,
    regime,
    bar,
  };
}

function structureScore(candles: Candle[]): number {
  if (candles.length < 30) return 0;
  const recent = candles.slice(-8);
  const prior = candles.slice(-20, -8);
  const rh = Math.max(...recent.map((c) => c.h));
  const rl = Math.min(...recent.map((c) => c.l));
  const ph = Math.max(...prior.map((c) => c.h));
  const pl = Math.min(...prior.map((c) => c.l));
  const hh = rh > ph;
  const hl = rl > pl;
  const lh = rh < ph;
  const ll = rl < pl;
  if (hh && hl) return 1;
  if (lh && ll) return -1;
  if (hh) return 0.35;
  if (ll) return -0.35;
  return 0;
}

function agreement(votes: Votes, side: Side): { core: number; total: number } {
  const want = side === "LONG" ? 1 : -1;
  const coreVotes = [votes.trend, votes.momentum, votes.breakout];
  const core = coreVotes.filter((v) => v === want).length;
  const total = core + (votes.meanReversion === want ? 1 : 0);
  return { core, total };
}

export function pricePnl(position: Position, mark: number): number {
  const dir = position.side === "LONG" ? 1 : -1;
  return ((mark - position.entry) / position.entry) * position.sizeUsd * dir;
}

export function equityOf(book: Book, marks: Partial<Record<MarketId, number>>): number {
  let eq = book.cash;
  for (const p of book.positions) {
    eq += p.collateralUsd;
    const mark = marks[p.market];
    if (mark && mark > 0) eq += pricePnl(p, mark) - p.fundingUsd;
  }
  return eq;
}

export function marksFrom(feeds: Feed[]): Partial<Record<MarketId, number>> {
  const marks: Partial<Record<MarketId, number>> = {};
  for (const f of feeds) {
    if (f.mark && f.mark > 0 && !f.error) marks[f.market] = f.mark;
  }
  return marks;
}

function breach(book: Book, settings: Settings, equity: number): string | null {
  if (book.dayStartEquity > 0) {
    const dayLoss = book.dayStartEquity - equity;
    if (dayLoss / book.dayStartEquity >= settings.maxDailyLossPct / 100) {
      return `daily loss limit ${settings.maxDailyLossPct}% hit`;
    }
  }
  if (book.peakEquity > 0) {
    const dd = (book.peakEquity - equity) / book.peakEquity;
    if (dd >= settings.maxDrawdownPct / 100) {
      return `drawdown limit ${settings.maxDrawdownPct}% hit`;
    }
  }
  return null;
}

export function protectionLock(
  book: Book,
  settings: Settings,
  marks: Partial<Record<MarketId, number>>,
): string | null {
  return breach(book, clampSettings(settings), equityOf(book, marks));
}

export function planOrder(
  analysis: Analysis,
  market: MarketId,
  side: Side,
  book: Book,
  settings: Settings,
  marks: Partial<Record<MarketId, number>>,
  mode: "AUTO" | "MANUAL",
): { ok: boolean; reasons: string[]; order: OrderPlan | null } {
  const reasons: string[] = [];
  if (!analysis.ok) reasons.push(...analysis.reasons);
  if (analysis.votes.volatility === "STAND_DOWN") {
    reasons.push("volatility agent stands down");
  }
  const score = analysis.composite;
  const aligned = side === "LONG" ? score : -score;
  if (mode === "AUTO" && aligned < settings.entryThreshold) {
    reasons.push(`score ${score} is inside the no-trade band (±${settings.entryThreshold})`);
  }
  if (mode === "MANUAL" && aligned < 0) {
    reasons.push("manual request fights the current score");
  }
  const votes = agreement(analysis.votes, side);
  if (mode === "AUTO" && votes.core < 2) {
    reasons.push("fewer than two core strategies agree");
  }
  if (book.positions.some((p) => p.market === market)) {
    reasons.push("this market already has a paper position");
  }
  if (book.positions.length >= settings.maxPositions) {
    reasons.push("position cap reached");
  }
  if (book.positions.some((p) => p.side === side)) {
    reasons.push("correlated exposure — one position per direction");
  }
  const bar = analysis.bar;
  const closed = book.lastCloseBar[market];
  if (closed != null && bar <= closed + (settings.cooldownBars - 1) * BAR_MS) {
    reasons.push("cooldown after the last close — no same-bar reentry");
  }

  const equity = equityOf(book, marks);
  const lock = breach(book, settings, equity);
  if (lock) reasons.push(lock);

  const mark = analysis.mark;
  const stopDistPct = clamp((1.6 * analysis.atr) / Math.max(mark, 1e-9), 0.006, 0.05);
  const roundTrip = (OPEN_FEE_BPS + CLOSE_FEE_BPS + SLIP_BPS) / 10_000;
  if (roundTrip > stopDistPct * 0.5) reasons.push("fees and slippage would eat the stop");

  const targetRisk = equity * (settings.riskPerTradePct / 100);
  let notional = targetRisk / stopDistPct;
  const leverage = clamp(settings.maxLeverage, 1.1, settings.maxLeverage);
  let collateral = notional / leverage;
  const collar = equity * (settings.maxCollateralPct / 100);
  if (collateral > collar) {
    collateral = collar;
    notional = collateral * leverage;
  }
  const cashRoom = Math.max(0, book.cash * 0.92);
  if (collateral > cashRoom) {
    collateral = cashRoom;
    notional = collateral * leverage;
  }
  if (collateral < 10) reasons.push("collateral would be under the $10 floor");
  if (notional < 20) reasons.push("notional too small after risk limits");
  const liqDist = 0.9 / leverage;
  if (liqDist < Math.max(0.08, stopDistPct * 1.8)) {
    reasons.push("liquidation distance is inside the desk floor");
  }
  if (leverage - settings.maxLeverage > 1e-9) reasons.push("leverage above the hard cap");

  const unique = [...new Set(reasons.filter(Boolean))];
  if (unique.length) return { ok: false, reasons: unique, order: null };

  const slip = SLIP_BPS / 10_000;
  const entry = side === "LONG" ? mark * (1 + slip) : mark * (1 - slip);
  const stop = side === "LONG" ? entry * (1 - stopDistPct) : entry * (1 + stopDistPct);
  const takeProfit = side === "LONG" ? entry * (1 + stopDistPct * 2.2) : entry * (1 - stopDistPct * 2.2);
  const openFeeUsd = notional * (OPEN_FEE_BPS / 10_000);
  const strategy =
    analysis.votes.breakout === (side === "LONG" ? 1 : -1)
      ? "breakout"
      : Math.abs(analysis.scores.trend) > 0.6
        ? "trend"
        : "momentum";

  return {
    ok: true,
    reasons: [`${side} plan passes risk checks`],
    order: {
      side,
      entry,
      sizeUsd: round2(notional),
      collateralUsd: round2(collateral),
      leverage: Math.round(leverage * 10) / 10,
      stop,
      takeProfit,
      stopDistPct,
      openFeeUsd: round2(openFeeUsd),
      strategy,
      strategyVersion: STRATEGY_VERSION,
    },
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function withMarket(analysis: Analysis, market: MarketId): Analysis & { market: MarketId } {
  return Object.assign(analysis, { market });
}

export function decideMarket(
  feed: Feed,
  book: Book,
  settings: Settings,
  marks: Partial<Record<MarketId, number>>,
  now: number,
  mode: "AUTO" | "MANUAL",
  forceSide?: Side,
): Decision {
  const analysis = withMarket(analyze(feed, now), feed.market);
  if (!analysis.ok || analysis.stale) {
    return {
      market: feed.market,
      action: "NO_TRADE",
      side: null,
      score: analysis.composite,
      reasons: analysis.reasons.length ? analysis.reasons : ["feed not usable"],
      analysis,
      order: null,
    };
  }
  const side: Side = forceSide ?? (analysis.composite >= 0 ? "LONG" : "SHORT");
  const existing = book.positions.find((p) => p.market === feed.market);
  if (existing) {
    return {
      market: feed.market,
      action: "HOLD",
      side: existing.side,
      score: analysis.composite,
      reasons: ["position already open — management only"],
      analysis,
      order: null,
    };
  }
  const plan = planOrder(analysis, feed.market, side, book, settings, marks, mode);
  if (!plan.ok || !plan.order) {
    return {
      market: feed.market,
      action: "NO_TRADE",
      side,
      score: analysis.composite,
      reasons: plan.reasons,
      analysis,
      order: null,
    };
  }
  return {
    market: feed.market,
    action: "OPEN",
    side,
    score: analysis.composite,
    reasons: plan.reasons,
    analysis,
    order: plan.order,
  };
}

function journal(
  book: Book,
  event: Omit<JournalEvent, "id"> & { id?: string },
): Book {
  const row: JournalEvent = {
    id: event.id ?? `j${event.ts.toString(36)}-${book.journal.length}`,
    ts: event.ts,
    kind: event.kind,
    market: event.market,
    title: event.title,
    detail: event.detail,
    pnlUsd: event.pnlUsd,
  };
  return { ...book, journal: [...book.journal, row].slice(-300) };
}

export function fingerprint(parts: string[]): string {
  const raw = parts.join("|");
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a-${(hash >>> 0).toString(16)}`;
}

function intentKey(market: MarketId, side: Side, bar: number): string {
  return `paper:${market}:${side}:${bar}`;
}

function rememberIntent(book: Book, intent: TradeIntent): Book {
  const intents = book.intents ?? [];
  if (intents.some((item) => item.key === intent.key)) return book;
  return { ...book, intents: [...intents, intent].slice(-80) };
}

function filledIntent(book: Book, key: string): boolean {
  return (book.intents ?? []).some((item) => item.key === key && item.status === "SIMULATED");
}

export type WalletInstruction =
  | "READ_BALANCE"
  | "READ_POSITIONS"
  | "OPEN_PERP"
  | "INCREASE_PERP"
  | "DECREASE_PERP"
  | "CLOSE_PERP"
  | "PAY_FEE"
  | "TRANSFER"
  | "CHANGE_OWNER"
  | "WITHDRAW"
  | "CHANGE_RISK"
  | "REVOKE_SESSION";

export const PERMISSIONS: { instruction: WalletInstruction; automation: "ALLOW" | "DENY" | "LIMITED" | "OWNER"; note: string }[] = [
  { instruction: "READ_BALANCE", automation: "ALLOW", note: "Read the paper book." },
  { instruction: "READ_POSITIONS", automation: "ALLOW", note: "Read paper positions. Not chain state." },
  { instruction: "OPEN_PERP", automation: "ALLOW", note: "Only after the risk engine accepts, and only as a paper fill." },
  { instruction: "INCREASE_PERP", automation: "DENY", note: "No averaging down and no automatic size increase." },
  { instruction: "DECREASE_PERP", automation: "ALLOW", note: "Full close only. Partial reduce is not built." },
  { instruction: "CLOSE_PERP", automation: "ALLOW", note: "Close stays available when entries are paused." },
  { instruction: "PAY_FEE", automation: "LIMITED", note: "Paper fee model only. No token transfer." },
  { instruction: "TRANSFER", automation: "DENY", note: "No arbitrary transfer." },
  { instruction: "CHANGE_OWNER", automation: "DENY", note: "Owner authority cannot be changed here." },
  { instruction: "WITHDRAW", automation: "DENY", note: "No treasury withdrawal." },
  { instruction: "CHANGE_RISK", automation: "OWNER", note: "Only the person at this desk, and only inside the Balanced ceiling." },
  { instruction: "REVOKE_SESSION", automation: "OWNER", note: "Revoke is owner-only." },
];

export function policyDecision(instruction: WalletInstruction, riskApproved: boolean): { allow: boolean; reason: string } {
  if (instruction === "TRANSFER" || instruction === "CHANGE_OWNER" || instruction === "WITHDRAW" || instruction === "INCREASE_PERP") {
    return { allow: false, reason: PERMISSIONS.find((row) => row.instruction === instruction)?.note ?? "denied" };
  }
  if (instruction === "CHANGE_RISK" || instruction === "REVOKE_SESSION") {
    return { allow: false, reason: "Owner action. The strategy engine cannot do this." };
  }
  if ((instruction === "OPEN_PERP" || instruction === "DECREASE_PERP" || instruction === "CLOSE_PERP") && !riskApproved && instruction === "OPEN_PERP") {
    return { allow: false, reason: "Risk engine has not authorized the entry." };
  }
  if (instruction === "PAY_FEE" && !riskApproved) {
    return { allow: false, reason: "Fees are charged only on an accepted paper fill." };
  }
  return { allow: true, reason: "Paper policy permits this instruction." };
}

export const SERVICES: { name: string; owns: string; runtime: string }[] = [
  { name: "GODS API", owns: "Account and settings", runtime: "Saves the paper book when you are signed in." },
  { name: "Market data", owns: "Price snapshots", runtime: "Public spot candles. Not a Jupiter oracle." },
  { name: "AI orchestrator", owns: "A written read", runtime: "Can comment. Cannot size, sign, or override a refusal." },
  { name: "Strategy engine", owns: "Signals", runtime: "Deterministic votes on the open desk." },
  { name: "Risk engine", owns: "Authorization", runtime: "Balanced ceilings gate every paper entry." },
  { name: "Wallet service", owns: "Delegation policy", runtime: "Paper session only. No key is generated or stored." },
  { name: "Jupiter adapter", owns: "Protocol quotes", runtime: "Not called. Published API is still 0.0.1." },
  { name: "Execution", owns: "Fill lifecycle", runtime: "Paper fill in this tab. No Solana submission." },
  { name: "Position manager", owns: "Stops and targets", runtime: "Paper stops, including after entries are paused." },
  { name: "Reconciliation", owns: "Book versus chain", runtime: "Compares nothing on-chain. The paper book is the only ledger." },
  { name: "Analytics", owns: "Paper performance", runtime: "Fees, funding proxy, and drawdown on this book." },
];

export const PIPELINE = [
  "Scan",
  "Signal",
  "Size",
  "Risk",
  "Simulate",
  "Paper fill",
  "Read back",
] as const;

export type ReleaseGate = { id: string; title: string; state: "NOT_VERIFIED" | "PAPER_ONLY"; note: string };

export const RELEASE_GATES: ReleaseGate[] = [
  { id: "audit", title: "Repository audit", state: "NOT_VERIFIED", note: "No file-and-line audit report is attached to this build." },
  { id: "security", title: "Critical security findings closed", state: "NOT_VERIFIED", note: "No signer exists to audit. That is not the same as a passed audit." },
  { id: "wallet", title: "Wallet permissions tested on chain", state: "NOT_VERIFIED", note: "The matrix below is enforced for paper instructions only." },
  { id: "jupiter", title: "Jupiter instructions verified", state: "NOT_VERIFIED", note: "Program IDs, PDAs, and the 0.0.1 API were not executed." },
  { id: "testnet", title: "Test environment compatibility", state: "NOT_VERIFIED", note: "Test stays locked beside mainnet." },
  { id: "paper", title: "Paper behavior on this desk", state: "PAPER_ONLY", note: "Entries, stops, and probes run while this screen is open." },
  { id: "reconcile", title: "Execution and chain reconciliation", state: "NOT_VERIFIED", note: "There is no transaction to reconcile." },
  { id: "recovery", title: "Cloud recovery", state: "NOT_VERIFIED", note: "A refresh disarms scanning. It does not resume a worker." },
  { id: "owner", title: "Owner approval for mainnet policy", state: "NOT_VERIFIED", note: "Not requested and not granted." },
  { id: "pilot", title: "Small-capital live pilot", state: "NOT_VERIFIED", note: "Locked. Balanced risk is not a license to trade live." },
  { id: "ops", title: "Monitoring and emergency procedures", state: "PAPER_ONLY", note: "Daily loss, drawdown, and flatten work on the paper book only." },
];

function closePosition(
  book: Book,
  position: Position,
  mark: number,
  now: number,
  title: string,
): Book {
  const gross = pricePnl(position, mark);
  const closeFee = position.sizeUsd * (CLOSE_FEE_BPS / 10_000);
  const pnl = gross - position.fundingUsd - closeFee;
  const cash = book.cash + position.collateralUsd + gross - position.fundingUsd - closeFee;
  let next: Book = {
    ...book,
    cash,
    realized: book.realized + gross - position.openFeeUsd - position.fundingUsd - closeFee,
    fees: book.fees + closeFee,
    fundingPaid: book.fundingPaid + position.fundingUsd,
    positions: book.positions.filter((p) => p.id !== position.id),
    lastCloseBar: { ...book.lastCloseBar, [position.market]: position.openedBar > 0 ? currentBar(mark, now, position) : now },
  };
  next = journal(next, {
    ts: now,
    kind: "CLOSE",
    market: position.market,
    title,
    detail: `${position.side} closed at ${mark.toFixed(4)}. Price PnL ${gross.toFixed(2)}, close fee ${closeFee.toFixed(2)}, funding ${position.fundingUsd.toFixed(2)}.`,
    pnlUsd: round2(pnl - position.openFeeUsd),
  });
  return next;
}

function currentBar(_mark: number, now: number, position: Position): number {
  return Math.max(position.openedBar, now);
}

function accrue(position: Position, feed: Feed | undefined, now: number): Position {
  if (!feed || feed.fundingRate == null) return position;
  const hours = Math.max(0, now - position.lastFundingAt) / 3_600_000;
  const charge = position.sizeUsd * feed.fundingRate * (hours / 8);
  const signed = position.side === "LONG" ? charge : -charge;
  return { ...position, fundingUsd: position.fundingUsd + signed, lastFundingAt: now };
}

function manage(position: Position, feed: Feed, analysis: Analysis): { position: Position; close?: string } {
  const mark = feed.mark ?? analysis.mark;
  let trail = position.trail;
  const favorable =
    position.side === "LONG" ? (mark - position.entry) / position.entry : (position.entry - mark) / position.entry;
  if (favorable >= position.stopDistPct) {
    const nextTrail =
      position.side === "LONG" ? mark - analysis.atr * 1.2 : mark + analysis.atr * 1.2;
    if (position.side === "LONG") trail = trail == null ? nextTrail : Math.max(trail, nextTrail);
    else trail = trail == null ? nextTrail : Math.min(trail, nextTrail);
  }
  const next = { ...position, trail };
  if (position.side === "LONG" && mark <= position.stop) return { position: next, close: "Stop loss" };
  if (position.side === "SHORT" && mark >= position.stop) return { position: next, close: "Stop loss" };
  if (position.side === "LONG" && mark >= position.takeProfit) return { position: next, close: "Take profit" };
  if (position.side === "SHORT" && mark <= position.takeProfit) return { position: next, close: "Take profit" };
  if (trail != null && position.side === "LONG" && mark <= trail) return { position: next, close: "Trailing stop" };
  if (trail != null && position.side === "SHORT" && mark >= trail) return { position: next, close: "Trailing stop" };
  const flipSide: Side = position.side === "LONG" ? "SHORT" : "LONG";
  const flipped = position.side === "LONG" ? analysis.composite <= -62 : analysis.composite >= 62;
  if (!analysis.stale && analysis.ok && flipped && agreement(analysis.votes, flipSide).core >= 2) {
    return { position: next, close: "Signal invalidated" };
  }
  return { position: next };
}

function pushCurve(book: Book, now: number, equity: number): Book {
  const last = book.curve[book.curve.length - 1];
  if (last && now - last.t < 60_000 && Math.abs(last.eq - equity) < 0.01) return book;
  return { ...book, curve: [...book.curve, { t: now, eq: round2(equity) }].slice(-360) };
}

export function previewDecisions(
  feeds: Feed[],
  book: Book,
  settings: Settings,
  now: number,
): Decision[] {
  const marks = marksFrom(feeds);
  return feeds.map((feed) => decideMarket(feed, book, settings, marks, now, "AUTO"));
}

export function tick(input: {
  book: Book;
  phase: Phase;
  settings: Settings;
  feeds: Feed[];
  now: number;
  allowEntries: boolean;
}): { book: Book; phase: Phase; decisions: Decision[]; note: string } {
  const settings = clampSettings(input.settings);
  let book: Book = {
    ...input.book,
    positions: input.book.positions.map((p) => ({ ...p })),
    lastCloseBar: { ...input.book.lastCloseBar },
    journal: input.book.journal.slice(),
    curve: input.book.curve.slice(),
  };
  let phase = input.phase;
  const note: string[] = [];
  const feeds = input.feeds;
  const byMarket = new Map(feeds.map((f) => [f.market, f]));

  if (book.dayKey !== dayKey(input.now)) {
    const eq = equityOf(book, marksFrom(feeds));
    book = { ...book, dayKey: dayKey(input.now), dayStartEquity: eq };
  }

  book = {
    ...book,
    positions: book.positions.map((p) => accrue(p, byMarket.get(p.market), input.now)),
  };

  for (const position of [...book.positions]) {
    const feed = byMarket.get(position.market);
    const stale = feedStale(feed, input.now);
    if (!feed || stale || !feed.mark) {
      note.push(`${position.market} management frozen (${stale ?? "no feed"})`);
      continue;
    }
    const analysis = withMarket(analyze(feed, input.now), feed.market);
    const managed = manage(position, feed, analysis);
    book = {
      ...book,
      positions: book.positions.map((p) => (p.id === position.id ? managed.position : p)),
    };
    if (managed.close) {
      const bar = feed.candles[feed.candles.length - 1]?.t ?? input.now;
      book = closePosition(book, managed.position, feed.mark, input.now, managed.close);
      book = { ...book, lastCloseBar: { ...book.lastCloseBar, [position.market]: bar } };
      note.push(`${position.market} ${managed.close}`);
    }
  }

  const marks = marksFrom(feeds);
  let equity = equityOf(book, marks);
  const lock = breach(book, settings, equity);
  if (lock && (book.positions.length || phase !== "DISARMED")) {
    for (const position of [...book.positions]) {
      const mark = marks[position.market];
      if (mark) book = closePosition(book, position, mark, input.now, "Emergency flatten");
    }
    equity = equityOf(book, marksFrom(feeds));
    phase = "EMERGENCY";
    book = journal(book, {
      ts: input.now,
      kind: "RISK",
      market: "BOOK",
      title: "Emergency stop",
      detail: `${lock}. New entries stay blocked until you acknowledge and reset the peak.`,
    });
    note.push(lock);
  }

  const decisions = previewDecisions(feeds, book, settings, input.now);
  const armed = phase === "SCANNING" || phase === "MONITORING";
  if (input.allowEntries && armed && phase !== "EMERGENCY") {
    const candidates = decisions
      .filter((d) => d.action === "OPEN" && d.order)
      .sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
    const best = candidates[0];
    if (best?.order) {
      const order = best.order;
      const bar = best.analysis?.bar ?? input.now;
      const key = intentKey(best.market, order.side, bar);
      const gate = policyDecision("OPEN_PERP", true);
      if (!gate.allow) {
        note.push(gate.reason);
      } else if (filledIntent(book, key)) {
        note.push(`${best.market} intent already filled on this bar`);
      } else {
        const position: Position = {
          id: `p${input.now.toString(36)}-${best.market}`,
          market: best.market,
          side: order.side,
          entry: order.entry,
          sizeUsd: order.sizeUsd,
          collateralUsd: order.collateralUsd,
          leverage: order.leverage,
          stop: order.stop,
          takeProfit: order.takeProfit,
          stopDistPct: order.stopDistPct,
          trail: null,
          openedAt: input.now,
          openedBar: bar,
          strategy: order.strategy,
          signalScore: best.score,
          openFeeUsd: order.openFeeUsd,
          fundingUsd: 0,
          lastFundingAt: input.now,
        };
        book = {
          ...book,
          cash: book.cash - order.collateralUsd - order.openFeeUsd,
          fees: book.fees + order.openFeeUsd,
          positions: [...book.positions, position],
        };
        book = rememberIntent(book, {
          key,
          ts: input.now,
          environment: "PAPER",
          market: best.market,
          side: order.side,
          strategy: order.strategy,
          strategyVersion: order.strategyVersion,
          riskRef: `balanced:${settings.riskPerTradePct}:${settings.maxLeverage}`,
          fingerprint: fingerprint([key, order.sizeUsd.toFixed(2), order.strategy, STRATEGY_VERSION]),
          signature: null,
          status: "SIMULATED",
          readback: "PAPER_BOOK",
          detail: "Paper fill. No Solana signature.",
        });
        book = journal(book, {
          ts: input.now,
          kind: "OPEN",
          market: best.market,
          title: `Paper ${order.side}`,
          detail: `${order.strategy} ${order.strategyVersion} score ${best.score}. Notional ${order.sizeUsd.toFixed(2)} at ${order.leverage.toFixed(1)}x. Collateral ${order.collateralUsd.toFixed(2)}. Stop ${order.stop.toFixed(4)}. This is not a Solana transaction.`,
        });
        note.push(`opened paper ${order.side} ${best.market}`);
      }
    }
  }

  equity = equityOf(book, marksFrom(feeds));
  if (equity > book.peakEquity) book = { ...book, peakEquity: equity };
  book = pushCurve(book, input.now, equity);
  if (phase !== "EMERGENCY" && phase !== "DISARMED" && phase !== "PAUSED") {
    phase = book.positions.length ? "MONITORING" : "SCANNING";
  }
  return { book, phase, decisions, note: note.join(" · ") || "scan complete" };
}

export function manualEntry(input: {
  book: Book;
  phase: Phase;
  settings: Settings;
  feed: Feed;
  feeds: Feed[];
  now: number;
  side: Side;
}): { book: Book; phase: Phase; decision: Decision } {
  const settings = clampSettings(input.settings);
  const marks = marksFrom(input.feeds);
  const decision = decideMarket(input.feed, input.book, settings, marks, input.now, "MANUAL", input.side);
  if (input.phase === "EMERGENCY") {
    return {
      book: journal(input.book, {
        ts: input.now,
        kind: "REJECT",
        market: input.feed.market,
        title: "Manual refused",
        detail: "Emergency lock is on.",
      }),
      phase: input.phase,
      decision: { ...decision, action: "NO_TRADE", order: null, reasons: ["emergency lock"] },
    };
  }
  if (decision.action !== "OPEN" || !decision.order) {
    const bar = decision.analysis?.bar ?? input.now;
    let book = journal(input.book, {
      ts: input.now,
      kind: "REJECT",
      market: input.feed.market,
      title: "Manual refused",
      detail: decision.reasons.join(". "),
    });
    book = rememberIntent(book, {
      key: `reject:${intentKey(input.feed.market, input.side, bar)}:${input.now}`,
      ts: input.now,
      environment: "PAPER",
      market: input.feed.market,
      side: input.side,
      strategy: "manual",
      strategyVersion: STRATEGY_VERSION,
      riskRef: "refused",
      fingerprint: fingerprint(["reject", input.feed.market, input.side, String(input.now)]),
      signature: null,
      status: "REJECTED",
      readback: "PAPER_BOOK",
      detail: decision.reasons[0] ?? "refused",
    });
    return { book, phase: input.phase, decision };
  }
  const gate = policyDecision("OPEN_PERP", true);
  if (!gate.allow) {
    return {
      book: journal(input.book, {
        ts: input.now,
        kind: "REJECT",
        market: input.feed.market,
        title: "Manual refused",
        detail: gate.reason,
      }),
      phase: input.phase,
      decision: { ...decision, action: "NO_TRADE", order: null, reasons: [gate.reason] },
    };
  }
  const applied = tick({
    book: input.book,
    phase: "SCANNING",
    settings,
    feeds: input.feeds.map((f) => (f.market === input.feed.market ? input.feed : f)),
    now: input.now,
    allowEntries: false,
  });
  const order = decision.order;
  const position: Position = {
    id: `m${input.now.toString(36)}-${input.feed.market}`,
    market: input.feed.market,
    side: order.side,
    entry: order.entry,
    sizeUsd: order.sizeUsd,
    collateralUsd: order.collateralUsd,
    leverage: order.leverage,
    stop: order.stop,
    takeProfit: order.takeProfit,
    stopDistPct: order.stopDistPct,
    trail: null,
    openedAt: input.now,
    openedBar: decision.analysis?.bar ?? input.now,
    strategy: "manual",
    signalScore: decision.score,
    openFeeUsd: order.openFeeUsd,
    fundingUsd: 0,
    lastFundingAt: input.now,
  };
  let book = applied.book;
  const bar = decision.analysis?.bar ?? input.now;
  const key = intentKey(input.feed.market, order.side, bar);
  if (book.positions.some((p) => p.market === input.feed.market) || filledIntent(book, key)) {
    return { book, phase: applied.phase, decision: { ...decision, action: "HOLD", reasons: ["managed before entry"] } };
  }
  book = {
    ...book,
    cash: book.cash - order.collateralUsd - order.openFeeUsd,
    fees: book.fees + order.openFeeUsd,
    positions: [...book.positions, position],
  };
  book = rememberIntent(book, {
    key,
    ts: input.now,
    environment: "PAPER",
    market: input.feed.market,
    side: order.side,
    strategy: "manual",
    strategyVersion: STRATEGY_VERSION,
    riskRef: `balanced:${settings.riskPerTradePct}:${settings.maxLeverage}`,
    fingerprint: fingerprint([key, order.sizeUsd.toFixed(2), "manual", STRATEGY_VERSION]),
    signature: null,
    status: "SIMULATED",
    readback: "PAPER_BOOK",
    detail: "Manual paper fill. No Solana signature.",
  });
  book = journal(book, {
    ts: input.now,
    kind: "OPEN",
    market: input.feed.market,
    title: `Manual paper ${order.side}`,
    detail: `Risk engine accepted a manual paper order. Notional ${order.sizeUsd.toFixed(2)}. Not a Solana transaction.`,
  });
  const phase: Phase = book.positions.length ? "MONITORING" : applied.phase;
  return { book, phase: input.phase === "DISARMED" ? "MONITORING" : phase, decision };
}

export function closeMarket(book: Book, feeds: Feed[], market: MarketId, now: number, title: string): Book {
  const position = book.positions.find((p) => p.market === market);
  if (!position) return book;
  const feed = feeds.find((f) => f.market === market);
  if (!feed?.mark || feedStale(feed, now)) {
    return journal(book, {
      ts: now,
      kind: "REJECT",
      market,
      title: "Close frozen",
      detail: "Refusing to close on a stale mark.",
    });
  }
  const bar = feed.candles[feed.candles.length - 1]?.t ?? now;
  let next = closePosition(book, position, feed.mark, now, title);
  next = { ...next, lastCloseBar: { ...next.lastCloseBar, [market]: bar } };
  return next;
}

export function flattenAll(book: Book, feeds: Feed[], now: number, title: string): Book {
  let next = book;
  for (const position of book.positions) {
    next = closeMarket(next, feeds, position.market, now, title);
  }
  return next;
}

export type BacktestResult = {
  trades: number;
  wins: number;
  net: number;
  fees: number;
  funding: number;
  maxDrawdownPct: number;
  endEquity: number;
  note: string;
};

export function runBacktest(feed: Feed, settings: Settings, entryFromIndex = 80): BacktestResult {
  const candles = feed.candles;
  if (candles.length < 90) {
    return {
      trades: 0,
      wins: 0,
      net: 0,
      fees: 0,
      funding: 0,
      maxDrawdownPct: 0,
      endEquity: PAPER_START,
      note: "Need at least 90 candles in the loaded window.",
    };
  }
  let book = emptyBook(candles[80].t);
  let phase: Phase = "SCANNING";
  let peak = PAPER_START;
  let maxDd = 0;
  for (let i = 80; i < candles.length; i++) {
    const slice = candles.slice(0, i + 1);
    const bar = slice[slice.length - 1];
    const now = bar.t + BAR_MS - 1_000;
    const sample: Feed = {
      ...feed,
      candles: slice,
      mark: bar.c,
      fetchedAt: now,
      error: null,
    };
    const stepped = tick({
      book,
      phase,
      settings,
      feeds: [sample],
      now,
      allowEntries: i >= entryFromIndex,
    });
    book = stepped.book;
    phase = stepped.phase === "EMERGENCY" ? "EMERGENCY" : "SCANNING";
    if (phase === "EMERGENCY") break;
    const eq = equityOf(book, { [feed.market]: bar.c });
    peak = Math.max(peak, eq);
    maxDd = Math.max(maxDd, peak > 0 ? ((peak - eq) / peak) * 100 : 0);
  }
  const last = candles[candles.length - 1];
  if (book.positions.length && last) {
    book = closeMarket(
      book,
      [{ ...feed, candles, mark: last.c, fetchedAt: last.t + BAR_MS, error: null }],
      feed.market,
      last.t + BAR_MS,
      "Backtest end flatten",
    );
  }
  const closes = book.journal.filter((j) => j.kind === "CLOSE" && j.title !== "Backtest end flatten");
  const wins = closes.filter((j) => (j.pnlUsd ?? 0) > 0).length;
  return {
    trades: closes.length,
    wins,
    net: round2(book.realized),
    fees: round2(book.fees),
    funding: round2(book.fundingPaid),
    maxDrawdownPct: Math.round(maxDd * 10) / 10,
    endEquity: round2(equityOf(book, { [feed.market]: last.c })),
    note:
      entryFromIndex > 80
        ? "Entries in this walk start after the earlier window. Bars before that are indicator history only. Not Jupiter fills and not evidence of profit."
        : "In-sample walk of this loaded 15-minute window with the same rules as the desk. Not out-of-sample. Not Jupiter fills. Not evidence of profit.",
  };
}

export type Probe = { name: string; pass: boolean; detail: string };

function trendCandles(dir: 1 | -1): Candle[] {
  const out: Candle[] = [];
  let price = 100;
  for (let i = 0; i < 96; i++) {
    const o = price;
    price = price * (1 + dir * 0.0032);
    const c = price;
    out.push({
      t: 1_700_000_000_000 + i * BAR_MS,
      o,
      h: Math.max(o, c) * 1.0015,
      l: Math.min(o, c) * 0.9985,
      c,
      v: 400 + i * 18,
    });
  }
  return out;
}

function feedFrom(candles: Candle[], now: number, market: MarketId = "SOL"): Feed {
  const last = candles[candles.length - 1];
  return {
    market,
    candles,
    mark: last.c,
    fundingRate: 0.0001,
    fetchedAt: now,
    source: "probe",
    fundingSource: "probe",
    error: null,
  };
}

export function runProbes(now = 1_700_000_000_000 + 96 * BAR_MS): Probe[] {
  const probes: Probe[] = [];
  const up = trendCandles(1);
  const down = trendCandles(-1);
  const upFeed = feedFrom(up, now);
  const upAnalysis = analyze(upFeed, now);
  probes.push({
    name: "Uptrend scores positive",
    pass: upAnalysis.composite > 40 && !upAnalysis.stale,
    detail: `composite ${upAnalysis.composite}, regime ${upAnalysis.regime}`,
  });
  const downAnalysis = analyze(feedFrom(down, now), now);
  probes.push({
    name: "Downtrend scores negative",
    pass: downAnalysis.composite < -40,
    detail: `composite ${downAnalysis.composite}`,
  });

  const stale = analyze({ ...upFeed, fetchedAt: now - 10 * 60_000 }, now);
  probes.push({
    name: "Stale quote is not tradable",
    pass: stale.stale && !stale.ok,
    detail: stale.reasons.join("; ") || "no reason",
  });

  const settings = clampSettings(DEFAULT_SETTINGS);
  const book = emptyBook(now);
  const first = tick({
    book,
    phase: "SCANNING",
    settings,
    feeds: [upFeed],
    now,
    allowEntries: true,
  });
  probes.push({
    name: "Qualified scan opens one paper position",
    pass: first.book.positions.length === 1 && first.book.fees > 0 && first.book.cash < PAPER_START,
    detail: `positions ${first.book.positions.length}, fees ${first.book.fees.toFixed(2)}, score ${first.decisions[0]?.score}`,
  });
  const second = tick({
    book: first.book,
    phase: "MONITORING",
    settings,
    feeds: [upFeed],
    now: now + 5_000,
    allowEntries: true,
  });
  probes.push({
    name: "Same bar does not open a duplicate",
    pass: second.book.positions.length === 1,
    detail: `positions ${second.book.positions.length}`,
  });
  const lev = first.book.positions[0]?.leverage ?? 99;
  probes.push({
    name: "Leverage stays inside the hard cap",
    pass: lev <= settings.maxLeverage + 1e-9 && lev >= 1.1,
    detail: `leverage ${lev}`,
  });

  const positioned = first.book.positions[0];
  const stopped: Feed = {
    ...upFeed,
    mark: positioned ? positioned.stop * 0.99 : 1,
    candles: up.map((c, i) => (i === up.length - 1 ? { ...c, c: positioned ? positioned.stop * 0.99 : c.c, l: positioned ? positioned.stop * 0.98 : c.l } : c)),
  };
  const stopNow = now + BAR_MS;
  stopped.candles = stopped.candles.map((c, i) => (i === stopped.candles.length - 1 ? { ...c, t: stopNow } : c));
  stopped.fetchedAt = stopNow;
  const afterStop = tick({
    book: first.book,
    phase: "MONITORING",
    settings,
    feeds: [stopped],
    now: stopNow,
    allowEntries: true,
  });
  probes.push({
    name: "Stop closes and does not reopen on that bar",
    pass: afterStop.book.positions.length === 0 && afterStop.book.journal.some((j) => j.title === "Stop loss"),
    detail: `positions ${afterStop.book.positions.length}`,
  });

  const winner = first.book.positions[0];
  const tpMark = winner ? winner.takeProfit * 1.01 : 1;
  const tpFeed: Feed = {
    ...upFeed,
    mark: tpMark,
    fetchedAt: stopNow,
    candles: up.map((c, i) => (i === up.length - 1 ? { ...c, t: stopNow, c: tpMark, h: tpMark * 1.001 } : c)),
  };
  const afterTp = tick({
    book: first.book,
    phase: "MONITORING",
    settings,
    feeds: [tpFeed],
    now: stopNow,
    allowEntries: false,
  });
  probes.push({
    name: "Take profit closes",
    pass: afterTp.book.positions.length === 0 && afterTp.book.journal.some((j) => j.title === "Take profit"),
    detail: afterTp.book.journal.at(-1)?.title ?? "none",
  });

  const broke: Book = { ...emptyBook(now), cash: 9000, dayStartEquity: 10_000, peakEquity: 10_000 };
  const emergency = tick({
    book: broke,
    phase: "SCANNING",
    settings,
    feeds: [upFeed],
    now,
    allowEntries: true,
  });
  probes.push({
    name: "Drawdown limit refuses new risk",
    pass: emergency.phase === "EMERGENCY" && emergency.book.positions.length === 0,
    detail: emergency.note,
  });

  const manual = manualEntry({
    book: emptyBook(now),
    phase: "DISARMED",
    settings,
    feed: { ...upFeed, fetchedAt: now - 10 * 60_000 },
    feeds: [{ ...upFeed, fetchedAt: now - 10 * 60_000 }],
    now,
    side: "LONG",
  });
  probes.push({
    name: "Manual request cannot bypass a stale feed",
    pass: manual.book.positions.length === 0 && manual.book.journal.some((j) => j.kind === "REJECT"),
    detail: manual.decision.reasons.join("; "),
  });

  const loose = clampSettings({
    maxLeverage: 10,
    riskPerTradePct: 5,
    maxDailyLossPct: 20,
    maxDrawdownPct: 50,
  });
  probes.push({
    name: "Balanced ceiling refuses a looser profile",
    pass:
      loose.maxLeverage === BALANCED.maxLeverage &&
      loose.riskPerTradePct === BALANCED.riskPerTradePct &&
      loose.maxDailyLossPct === BALANCED.maxDailyLossPct &&
      loose.maxDrawdownPct === BALANCED.maxDrawdownPct,
    detail: `${loose.maxLeverage}x · ${loose.riskPerTradePct}% · day ${loose.maxDailyLossPct}% · dd ${loose.maxDrawdownPct}%`,
  });

  const denied = ["TRANSFER", "WITHDRAW", "CHANGE_OWNER", "INCREASE_PERP"] as const;
  probes.push({
    name: "Policy denies transfer, withdraw, owner change, and adds",
    pass: denied.every((instruction) => policyDecision(instruction, true).allow === false) && policyDecision("OPEN_PERP", false).allow === false && policyDecision("OPEN_PERP", true).allow === true,
    detail: denied.map((instruction) => `${instruction}:${policyDecision(instruction, true).allow}`).join(" "),
  });

  const opened = first.book.positions[0];
  const replayBook: Book = opened
    ? {
        ...first.book,
        positions: [],
        cash: first.book.cash + opened.collateralUsd + opened.openFeeUsd,
      }
    : first.book;
  const replay = tick({
    book: replayBook,
    phase: "SCANNING",
    settings,
    feeds: [upFeed],
    now: now + 1_000,
    allowEntries: true,
  });
  probes.push({
    name: "A filled intent cannot open again on the same bar",
    pass: replay.book.positions.length === 0 && (first.book.intents ?? []).some((item) => item.status === "SIMULATED" && item.signature === null),
    detail: `replay positions ${replay.book.positions.length}, intents ${first.book.intents?.length ?? 0}`,
  });

  return probes;
}

export type AcceptanceStatus = "PLANNED" | "IMPLEMENTED" | "INTEGRATED" | "TESTED" | "VERIFIED" | "BLOCKED";

export type AcceptanceItem = {
  id: string;
  title: string;
  status: AcceptanceStatus;
  note: string;
};

export const ACCEPTANCE: AcceptanceItem[] = [
  { id: "wallet", title: "Wallet signing and authorization security audit", status: "BLOCKED", note: "A paper session and an instruction matrix exist. No delegated signer is provisioned. No seed is stored. Nothing has been audited." },
  { id: "idl", title: "Jupiter Anchor IDL and program-address verification", status: "BLOCKED", note: "Official Perps API is marked 0.0.1. This build does not call it and does not submit Anchor instructions." },
  { id: "oracle", title: "Actual market and oracle account verification", status: "BLOCKED", note: "Prices are spot candles, not Jupiter oracle accounts." },
  { id: "lifecycle", title: "SOL, BTC and ETH position lifecycle tests", status: "BLOCKED", note: "No on-chain open, increase, decrease, or close." },
  { id: "sides", title: "Long and short execution tests", status: "BLOCKED", note: "Paper long and short only." },
  { id: "size", title: "Position increase, decrease and full-close tests", status: "BLOCKED", note: "Paper full-close exists. Increase and partial close are not implemented." },
  { id: "tpsl", title: "Take-profit and stop-loss verification", status: "BLOCKED", note: "Paper stops exist. They are not verified against Jupiter positions." },
  { id: "liq", title: "Liquidation and collateral safety tests", status: "BLOCKED", note: "Liquidation distance is an approximation, not a protocol simulation." },
  { id: "dup", title: "Duplicate transaction prevention", status: "IMPLEMENTED", note: "A paper intent key blocks a second fill on the same signal bar. There is still no Solana transaction layer." },
  { id: "rpc", title: "RPC timeout and transaction recovery tests", status: "BLOCKED", note: "No Solana RPC trading path." },
  { id: "restart", title: "Restart without duplicate trades", status: "BLOCKED", note: "The paper book is stored on this device. A restart cannot double-send a transaction because it sends none." },
  { id: "limits", title: "Trading limits and emergency stop", status: "IMPLEMENTED", note: "Balanced ceilings: 0.5% risk, 2% daily loss, 6% drawdown, 3× leverage. Paper only. Sliders cannot loosen them." },
  { id: "backtest", title: "Backtesting with fees, funding and slippage", status: "IMPLEMENTED", note: "In-sample on the loaded window, using the fee and funding proxies disclosed on the desk." },
  { id: "oos", title: "Out-of-sample strategy validation", status: "BLOCKED", note: "Not done. Do not treat the in-sample walk as validation." },
  { id: "paper", title: "Continuous paper trading", status: "IMPLEMENTED", note: "Scans while this screen is open. It is not a 24/7 cloud process." },
  { id: "pilot", title: "Mainnet small-capital controlled pilot", status: "BLOCKED", note: "Live execution is locked. There is no pilot." },
  { id: "reconcile", title: "On-chain transaction and database reconciliation", status: "BLOCKED", note: "Account save stores the paper book only. It does not reconcile chain state." },
  { id: "dr", title: "Monitoring, alerts and disaster recovery", status: "BLOCKED", note: "No pager, no worker health check, no disaster failover." },
];

export function verifiedCount(): number {
  return ACCEPTANCE.filter((item) => item.status === "VERIFIED").length;
}
