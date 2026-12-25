import { type Book, type Feed, type Settings, runBacktest } from "./engine.ts";

export function paperPerformance(book: Book, fromMs: number | null) {
  const closes = book.journal.filter(
    (event) => event.kind === "CLOSE" && typeof event.pnlUsd === "number" && (fromMs == null || event.ts >= fromMs),
  );
  const wins = closes.filter((event) => (event.pnlUsd ?? 0) > 0);
  const losses = closes.filter((event) => (event.pnlUsd ?? 0) < 0);
  const gain = wins.reduce((sum, event) => sum + (event.pnlUsd ?? 0), 0);
  const loss = Math.abs(losses.reduce((sum, event) => sum + (event.pnlUsd ?? 0), 0));
  const points = book.curve.filter((point) => fromMs == null || point.t >= fromMs);
  let peak = points[0]?.eq ?? 0;
  let maxDrawdownPct = 0;
  for (const point of points) {
    peak = Math.max(peak, point.eq);
    if (peak > 0) maxDrawdownPct = Math.max(maxDrawdownPct, ((peak - point.eq) / peak) * 100);
  }
  return {
    closes: closes.length,
    wins: wins.length,
    losses: losses.length,
    profitFactor: loss === 0 ? null : gain / loss,
    realizedInRange: closes.reduce((sum, event) => sum + (event.pnlUsd ?? 0), 0),
    maxDrawdownPct,
    feesBook: book.fees,
    fundingBook: book.fundingPaid,
    rangeNote:
      "Win, loss, and profit factor use paper CLOSE records in the selected range. Fees and funding are book totals, not range totals. Unrealized PnL is marked on the open paper positions only.",
  };
}

export function compareWindows(feed: Feed, settings: Settings) {
  const count = feed.candles.length;
  if (count < 120) {
    return { ok: false as const, reason: "Need at least 120 candles before a holdout window is separated." };
  }
  const sampleBars = Math.max(90, Math.floor(count * 0.7));
  const holdoutBars = Math.max(90, count - sampleBars);
  const sample = runBacktest({ ...feed, candles: feed.candles.slice(0, sampleBars) }, settings);
  const holdout = runBacktest({ ...feed, candles: feed.candles.slice(count - holdoutBars) }, settings);
  return {
    ok: true as const,
    sample,
    holdout,
    sampleBars,
    holdoutBars,
    note: "The holdout keeps warmup bars, so it can overlap the sample. Both walks use the paper rules on spot candles. Neither is a Jupiter fill or a forecast.",
  };
}

export function paperExport(book: Book, now = Date.now()) {
  return {
    kind: "gods-paper-book",
    exportedAt: new Date(now).toISOString(),
    note: "Paper records only. Not Jupiter positions and not a performance claim.",
    book,
  };
}
