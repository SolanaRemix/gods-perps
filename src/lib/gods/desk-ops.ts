import { type Book, type Feed, type Settings, runBacktest } from "./engine.ts";

export function paperPerformance(book: Book, fromMs: number | null) {
  const seen = new Set<string>();
  const closes = book.journal.filter((event) => {
    if (event.kind !== "CLOSE" || typeof event.pnlUsd !== "number") return false;
    if (fromMs != null && event.ts < fromMs) return false;
    if (seen.has(event.id)) return false;
    seen.add(event.id);
    return true;
  });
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
      "Win, loss, and profit factor use unique paper CLOSE records in the selected calendar range. A zero result is neither a win nor a loss. Fees and funding are book totals, not range totals. Unrealized PnL is the open paper mark only.",
  };
}

export function compareWindows(feed: Feed, settings: Settings) {
  const count = feed.candles.length;
  if (count < 120) {
    return { ok: false as const, reason: "Need at least 120 candles before a holdout window is separated." };
  }
  const sampleBars = Math.max(90, Math.floor(count * 0.7));
  if (count - sampleBars < 1) {
    return { ok: false as const, reason: "The loaded window does not leave a bar after the sample cut." };
  }
  const sample = runBacktest({ ...feed, candles: feed.candles.slice(0, sampleBars) }, settings);
  const holdout = runBacktest(feed, settings, sampleBars);
  return {
    ok: true as const,
    sample,
    holdout,
    sampleBars,
    holdoutBars: count - sampleBars,
    note: "Holdout entries start after the sample cut. Earlier bars are indicator history, not a second trade on the sample. Neither window is a Jupiter fill or a forecast.",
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
