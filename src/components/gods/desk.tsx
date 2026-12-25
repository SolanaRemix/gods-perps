import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  FlaskConical,
  Gauge,
  Layers,
  LineChart,
  Lock,
  Pause,
  Play,
  Radio,
  ScrollText,
  Settings,
  Shield,
  Square,
  Wallet,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  ACCEPTANCE,
  ASSUMPTIONS,
  BALANCED,
  HARD,
  PERMISSIONS,
  PIPELINE,
  RELEASE_GATES,
  SERVICES,
  type MarketId,
  type PaperSession,
  type Probe,
  equityOf,
  marksFrom,
  pricePnl,
  sessionActive,
} from "@/lib/gods/engine";
import { money, px, signedPct, tone } from "@/lib/gods/format";
import { JUPITER_STATUS } from "@/lib/gods/production";
import { compareWindows, paperExport, paperPerformance } from "@/lib/gods/desk-ops";
import { formatDeskTime, rangeStartInZone } from "@/lib/gods/prefs";
import {
  acknowledgeEmergency,
  acceptanceSummary,
  armPaper,
  askInterpreter,
  authorizePaperSession,
  checkHealth,
  closeAllPaper,
  closeOne,
  hydrate,
  operatorEmergency,
  patchPrefs,
  pausePaper,
  patchSettings,
  refreshFeeds,
  requestManual,
  resetBook,
  resetPeak,
  revokePaperSession,
  recordLiveRefusal,
  runArmedTick,
  runDeskProbes,
  runLab,
  saveCloud,
  savePrefsToAccount,
  selectMarket,
  setCloudEnabled,
  setOwner,
  stopAll,
  useDesk,
} from "@/lib/gods/store";
import { Mark } from "./mark";
import { SettingsBoard } from "./settings-board";

type Section =
  | "home"
  | "trade"
  | "auto"
  | "signals"
  | "positions"
  | "performance"
  | "plane"
  | "wallet"
  | "lab"
  | "risk"
  | "activity"
  | "settings"
  | "release";

const NAV: { id: Section; label: string; icon: typeof Radio }[] = [
  { id: "home", label: "Home", icon: Radio },
  { id: "trade", label: "Trade", icon: LineChart },
  { id: "auto", label: "Auto", icon: Play },
  { id: "signals", label: "Signal", icon: Activity },
];

const MORE: { id: Section; label: string; icon: typeof Radio; note: string }[] = [
  { id: "positions", label: "Positions", icon: Shield, note: "Open paper risk" },
  { id: "performance", label: "Performance", icon: LineChart, note: "Realized paper results" },
  { id: "plane", label: "Control plane", icon: Layers, note: "What this build actually runs" },
  { id: "wallet", label: "Wallet", icon: Wallet, note: "Paper session and locked signer" },
  { id: "lab", label: "Strategy lab", icon: FlaskConical, note: "In-sample walk only" },
  { id: "risk", label: "Risk controls", icon: Gauge, note: "Hard ceilings" },
  { id: "activity", label: "Activity", icon: ScrollText, note: "Decision journal" },
  { id: "settings", label: "Settings", icon: Settings, note: "Book and account" },
  { id: "release", label: "Release", icon: Lock, note: "What is actually proven" },
];

const PHASE: Record<string, string> = {
  DISARMED: "Disarmed",
  SCANNING: "Scanning",
  PAUSED: "Paused",
  MONITORING: "Monitoring",
  EMERGENCY: "Emergency",
};

export function Desk() {
  const desk = useDesk();
  const { user, isPending } = useCurrentUserState();
  const [section, setSection] = useState<Section>("home");
  const [more, setMore] = useState(false);
  const [confirm, setConfirm] = useState<"stop" | "reset" | "peak" | "closeAll" | "emergency" | null>(null);
  const [pendingClose, setPendingClose] = useState<MarketId | null>(null);
  const [probes, setProbes] = useState<Probe[]>([]);
  const [walletNote, setWalletNote] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<"all" | "7" | "30">("all");
  const [walkNote, setWalkNote] = useState<string | null>(null);
  const [version, setVersion] = useState<{ commit: string | null; ref: string | null } | null>(null);

  useEffect(() => {
    setMounted(true);
    hydrate();
    void refreshFeeds();
    const id = setInterval(() => void refreshFeeds(), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setCloudEnabled(Boolean(user));
  }, [user]);

  useEffect(() => {
    if (section !== "release" && section !== "settings" && section !== "plane") return;
    void fetch("/api/version")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (body && typeof body === "object") setVersion({ commit: body.commit ?? null, ref: body.ref ?? null });
      })
      .catch(() => setVersion(null));
  }, [section]);

  useEffect(() => {
    if (desk.phase !== "SCANNING" && desk.phase !== "MONITORING" && desk.phase !== "PAUSED") return;
    runArmedTick();
    const id = setInterval(runArmedTick, 12_000);
    return () => clearInterval(id);
  }, [desk.phase]);

  const marks = marksFrom(desk.feeds);
  const equity = equityOf(desk.book, marks);
  const day = equity - desk.book.dayStartEquity;
  const drawdown = desk.book.peakEquity > 0 ? ((desk.book.peakEquity - equity) / desk.book.peakEquity) * 100 : 0;
  const openPnl = desk.book.positions.reduce((sum, position) => {
    const mark = marks[position.market];
    return mark ? sum + pricePnl(position, mark) - position.fundingUsd : sum;
  }, 0);
  const counts = acceptanceSummary();
  const fromMs = range === "all" ? null : rangeStartInZone(Date.now(), Number(range), desk.prefs.timezone);
  const stats = paperPerformance(desk.book, fromMs);
  const feed = desk.feeds.find((item) => item.market === desk.selected) ?? desk.feeds[0];
  const decision = desk.decisions.find((item) => item.market === desk.selected) ?? desk.decisions[0];

  function go(next: Section) {
    setSection(next);
    setMore(false);
    setConfirm(null);
    setPendingClose(null);
  }

  async function connectWallet() {
    const provider = (
      window as unknown as {
        solana?: {
          isPhantom?: boolean;
          connect: () => Promise<{ publicKey: { toString(): string } }>;
          disconnect?: () => Promise<void>;
        };
      }
    ).solana;
    if (!provider?.isPhantom) {
      setWalletNote("No Phantom provider in this browser. Live signing stays disabled.");
      return;
    }
    try {
      const result = await provider.connect();
      setOwner(result.publicKey.toString());
      setWalletNote("Owner wallet connected for display only. This desk will not ask it to sign a perp order.");
    } catch {
      setWalletNote("Wallet connection was dismissed.");
    }
  }

  async function disconnectWallet() {
    const provider = (window as unknown as { solana?: { disconnect?: () => Promise<void> } }).solana;
    try {
      await provider?.disconnect?.();
    } catch {
      // The public key is cleared either way.
    }
    setOwner(null);
    setWalletNote("Owner wallet disconnected. No key material was stored.");
  }

  return (
    <div className="min-h-screen bg-void text-ink">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-line bg-panel px-3 py-4 md:flex">
        <div className="mb-6 flex items-center gap-3 px-2">
          <Mark />
          <div>
            <p className="text-sm font-semibold">GODS Jupiter</p>
            <p className="text-xs text-mute">Perps · paper</p>
          </div>
        </div>
        {[...NAV, ...MORE].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => go(item.id)}
            className={`mb-1 flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-sm ${section === item.id ? "bg-panel-2 text-ink" : "text-mute"}`}
          >
            <item.icon className="size-4" />
            {item.label}
          </button>
        ))}
      </aside>

      <div className="md:pl-56">
        <header className="sticky top-0 z-20 border-b border-line bg-void px-4 py-3">
          <div className="mx-auto flex w-full max-w-3xl items-center gap-3">
            <Mark className="size-9 md:hidden" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-semibold">GODS Jupiter</h1>
                <Pill>Paper</Pill>
                <Pill>Balanced</Pill>
                <Pill tone="ember">Mainnet locked</Pill>
              </div>
              <p className="text-xs text-mute">{PHASE[desk.phase]} · {sessionLabel(desk.session)} · {counts.verified}/{counts.total} verified</p>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 pb-28 md:pb-10">
          {desk.banner ? (
            <p className="rounded-card border border-line bg-panel-2 px-4 py-3 text-sm text-ink">{desk.banner}</p>
          ) : null}

          {section === "home" ? (
            <>
              <Card>
                <Eyebrow>Paper equity</Eyebrow>
                <p className={`mt-1 font-mono text-3xl font-semibold tabular-nums ${tone(equity - 10_000)}`}>{money(equity)}</p>
                <p className="mt-1 text-xs text-mute">Simulated book. Not a wallet balance and not JLP collateral.</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <Stat label="Day" value={signedPct((day / Math.max(desk.book.dayStartEquity, 1)) * 100)} className={tone(day)} />
                  <Stat label="Open" value={money(openPnl)} className={tone(openPnl)} />
                  <Stat label="Drawdown" value={signedPct(-drawdown)} className={drawdown > 0 ? "text-ember" : "text-mute"} />
                </div>
              </Card>
              <div className="flex flex-col gap-2">
                {(["SOL", "BTC", "ETH"] as MarketId[]).map((market) => {
                  const row = desk.feeds.find((item) => item.market === market);
                  const call = desk.decisions.find((item) => item.market === market);
                  return (
                    <button
                      key={market}
                      type="button"
                      onClick={() => {
                        selectMarket(market);
                        go("trade");
                      }}
                      className="grid min-h-11 grid-cols-[3.5rem_1fr_auto] items-center gap-3 rounded-card border border-line bg-panel px-4 py-3 text-left"
                    >
                      <span className="font-semibold">{market}</span>
                      <span className="font-mono text-sm tabular-nums">{row?.mark ? px(row.mark) : "—"}</span>
                      <span className={`font-mono text-sm tabular-nums ${tone(call?.score ?? 0)}`}>
                        {call ? call.score : desk.feedState === "LOADING" ? "…" : "—"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <Card>
                <Eyebrow>Latest read</Eyebrow>
                <p className="mt-2 text-sm">{decision ? decision.reasons[0] : "Waiting for the public candle feed."}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {desk.phase === "SCANNING" || desk.phase === "MONITORING" ? (
                    <button type="button" className={ghost} onClick={pausePaper}>
                      <Pause className="mr-2 inline size-4" />
                      Pause
                    </button>
                  ) : sessionActive(desk.session) ? (
                    <button type="button" className={primary} onClick={armPaper} disabled={desk.phase === "EMERGENCY"}>
                      <Play className="mr-2 inline size-4" />
                      Start paper
                    </button>
                  ) : (
                    <button type="button" className={primary} onClick={authorizePaperSession} disabled={desk.phase === "EMERGENCY"}>
                      Authorize session
                    </button>
                  )}
                  <button type="button" className={danger} onClick={() => setConfirm("stop")}>
                    Stop all
                  </button>
                </div>
              </Card>
              <button type="button" onClick={() => go("release")} className="text-left text-sm text-mute">
                Release evidence {counts.verified}/{counts.total} verified · {counts.implemented} implemented in paper only.
              </button>
              <Card>
                <Eyebrow>V1.0 decisions</Eyebrow>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>Delegated signer · policy only, no key on this device</li>
                  <li>Balanced · {BALANCED.riskPerTradePct}% risk, {BALANCED.maxDailyLossPct}% day, {BALANCED.maxDrawdownPct}% drawdown, {BALANCED.maxLeverage}×</li>
                  <li>Mainnet · built as a locked environment, not a live path</li>
                </ul>
                <p className="mt-3 text-xs text-mute">{BALANCED.note}</p>
              </Card>
            </>
          ) : null}

          {section === "trade" ? (
            <>
              <div className="grid grid-cols-3 gap-2">
                {(["SOL", "BTC", "ETH"] as MarketId[]).map((market) => (
                  <button
                    key={market}
                    type="button"
                    onClick={() => selectMarket(market)}
                    className={`min-h-11 rounded-card border text-sm font-semibold ${desk.selected === market ? "border-signal bg-panel text-signal" : "border-line bg-panel text-mute"}`}
                  >
                    {market}
                  </button>
                ))}
              </div>
              <Card>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <Eyebrow>{feed?.source ?? "Feed"}</Eyebrow>
                    <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">{feed?.mark ? px(feed.mark) : "—"}</p>
                  </div>
                  <p className={`font-mono text-lg tabular-nums ${tone(decision?.score ?? 0)}`}>{decision ? decision.score : "—"}</p>
                </div>
                <div className="mt-3 h-40 min-w-0">
                  {mounted && feed && feed.candles.length > 5 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={feed.candles.slice(-80).map((candle) => ({ c: candle.c }))}>
                        <YAxis hide domain={["dataMin", "dataMax"]} />
                        <Area dataKey="c" stroke="var(--color-signal)" fill="var(--color-signal)" fillOpacity={0.14} strokeWidth={2} dot={false} isAnimationActive={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-sm text-mute">{feed?.error ?? "Waiting for the 15-minute feed."}</p>
                  )}
                </div>
              </Card>
              <Card>
                <Eyebrow>{decision?.action ?? "NO TRADE"} {decision?.side ?? ""}</Eyebrow>
                <ul className="mt-2 space-y-1 text-sm text-mute">
                  {(decision?.reasons ?? ["No decision yet."]).slice(0, 4).map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" className={primary} onClick={() => requestManual("LONG")}>
                    Paper long
                  </button>
                  <button type="button" className={danger} onClick={() => requestManual("SHORT")}>
                    Paper short
                  </button>
                </div>
                <p className="mt-3 text-xs text-mute">Manual requests still die if the risk engine refuses. Neither button signs a Solana transaction.</p>
              </Card>
            </>
          ) : null}

          {section === "auto" ? (
            <>
              <Card>
                <Eyebrow>State</Eyebrow>
                <ol className="mt-3 space-y-2">
                  {["DISARMED", "SCANNING", "MONITORING", "PAUSED", "EMERGENCY"].map((phase) => (
                    <li key={phase} className={`flex min-h-11 items-center gap-3 text-sm ${desk.phase === phase ? "text-signal" : "text-mute"}`}>
                      <span className={`size-2 rounded-full ${desk.phase === phase ? "bg-signal" : "bg-line"}`} />
                      {PHASE[phase]}
                    </li>
                  ))}
                </ol>
              </Card>
              <Controls confirm={confirm} setConfirm={setConfirm} phase={desk.phase} sessionOn={sessionActive(desk.session)} />
              <Card>
                <Eyebrow>This scan</Eyebrow>
                <ul className="mt-2 space-y-2 text-sm">
                  {desk.decisions.length === 0 ? <li className="text-mute">No scan yet.</li> : null}
                  {desk.decisions.map((item) => (
                    <li key={item.market} className="flex items-start justify-between gap-3">
                      <span>{item.market} · {item.action}</span>
                      <span className={`font-mono tabular-nums ${tone(item.score)}`}>{item.score}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-mute">{ASSUMPTIONS.session}</p>
                {desk.book.intents?.length ? (
                  <p className="mt-2 text-xs text-mute">
                    Last intent {desk.book.intents[desk.book.intents.length - 1].status} · {desk.book.intents[desk.book.intents.length - 1].market} · no signature
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-mute">No paper intent yet. A signal is not an order.</p>
                )}
              </Card>
            </>
          ) : null}

          {section === "signals" ? (
            <>
              {(decision?.analysis ? [decision.analysis] : []).map((analysis) => (
                <Card key="score">
                  <Eyebrow>Weighted score · research weights, not a proven edge</Eyebrow>
                  <div className="mt-3 space-y-2">
                    <Meter label="Trend 25" value={analysis.scores.trend} />
                    <Meter label="Momentum 20" value={analysis.scores.momentum} />
                    <Meter label="Volume 15" value={analysis.scores.volume} />
                    <Meter label="Structure 15" value={analysis.scores.structure} />
                    <Meter label="Volatility 10" value={analysis.scores.volatility} />
                    <Meter label="Liquidity 10" value={analysis.scores.liquidity} />
                    <Meter label="Funding 5" value={analysis.scores.funding} />
                  </div>
                  <p className="mt-3 font-mono text-sm tabular-nums">
                    RSI {analysis.rsi.toFixed(1)} · ATR {(analysis.atrPct * 100).toFixed(2)}% · {analysis.regime}
                  </p>
                </Card>
              ))}
              <Card>
                <Eyebrow>Votes</Eyebrow>
                <p className="mt-2 text-sm text-mute">
                  {decision?.analysis
                    ? `Trend ${decision.analysis.votes.trend} · Momentum ${decision.analysis.votes.momentum} · Breakout ${decision.analysis.votes.breakout} · Mean reversion ${decision.analysis.votes.meanReversion} · Vol ${decision.analysis.votes.volatility}`
                    : "Votes appear after the first feed."}
                </p>
                <button type="button" className={`${ghost} mt-4 w-full`} onClick={() => void askInterpreter()}>
                  Ask for a read
                </button>
                <p className="mt-3 text-sm">{desk.brief ?? "The model can comment. It cannot size, sign, or bypass a refusal."}</p>
              </Card>
            </>
          ) : null}

          {section === "positions" ? (
            desk.book.positions.length === 0 ? (
              <Card>
                <Eyebrow>Flat</Eyebrow>
                <p className="mt-2 text-sm text-mute">No paper position. A fresh signal still has to clear score, votes, cooldown, and the risk caps.</p>
              </Card>
            ) : (
              desk.book.positions.map((position) => {
                const mark = marks[position.market] ?? position.entry;
                const pnl = pricePnl(position, mark) - position.fundingUsd;
                return (
                  <Card key={position.id}>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold">{position.market} {position.side}</h2>
                      <span className={`font-mono tabular-nums ${tone(pnl)}`}>{money(pnl)}</span>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <Fact label="Entry" value={px(position.entry)} />
                      <Fact label="Mark" value={px(mark)} />
                      <Fact label="Size" value={money(position.sizeUsd)} />
                      <Fact label="Leverage" value={`${position.leverage.toFixed(1)}x`} />
                      <Fact label="Stop" value={px(position.stop)} />
                      <Fact label="Target" value={px(position.takeProfit)} />
                      <Fact label="Collateral" value={money(position.collateralUsd)} />
                      <Fact label="Funding" value={money(position.fundingUsd)} />
                    </dl>
                    <button
                      type="button"
                      className={`${danger} mt-4 w-full`}
                      onClick={() => {
                        if (desk.prefs.confirmClose) setPendingClose(position.market);
                        else closeOne(position.market);
                      }}
                    >
                      Close paper position
                    </button>
                    {pendingClose === position.market ? (
                      <div className="mt-3">
                        <p className="text-sm">Close the paper {position.market} position at the current mark?</p>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <button type="button" className={danger} onClick={() => { closeOne(position.market); setPendingClose(null); }}>Confirm</button>
                          <button type="button" className={ghost} onClick={() => setPendingClose(null)}>Cancel</button>
                        </div>
                      </div>
                    ) : null}
                  </Card>
                );
              })
            )
          ) : null}
          {section === "positions" && desk.book.positions.length > 0 ? (
            <Card>
              {confirm === "closeAll" ? (
                <Confirm
                  copy="Close every paper position that still has a fresh mark?"
                  onYes={() => {
                    closeAllPaper();
                    setConfirm(null);
                  }}
                  onNo={() => setConfirm(null)}
                />
              ) : (
                <button type="button" className={`${danger} w-full`} onClick={() => setConfirm("closeAll")}>Close all paper positions</button>
              )}
              <p className="mt-2 text-xs text-mute">Paper marks only. A stale feed leaves that position open. These are not Jupiter positions.</p>
            </Card>
          ) : null}

          {section === "performance" ? (
            <Card>
              <Eyebrow>Paper curve</Eyebrow>
              <div className="mt-3 h-40 min-w-0">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={desk.book.curve.filter((point) => fromMs == null || point.t >= fromMs)}>
                      <YAxis hide domain={["dataMin", "dataMax"]} />
                      <Area dataKey="eq" stroke="var(--color-signal)" fill="var(--color-signal)" fillOpacity={0.12} strokeWidth={2} dot={false} isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-mute">Curve loads with the book.</p>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Fact label="Realized" value={money(desk.book.realized)} />
                <Fact label="Open PnL" value={money(openPnl)} />
                <Fact label="Fees" value={money(stats.feesBook)} />
                <Fact label="Funding" value={money(stats.fundingBook)} />
                <Fact label="Wins" value={String(stats.wins)} />
                <Fact label="Losses" value={String(stats.losses)} />
                <Fact label="Profit factor" value={stats.profitFactor == null ? "n/a" : stats.profitFactor.toFixed(2)} />
                <Fact label="Range DD" value={signedPct(-stats.maxDrawdownPct)} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {(["all", "7", "30"] as const).map((item) => (
                  <button key={item} type="button" className={range === item ? primary : ghost} onClick={() => setRange(item)}>
                    {item === "all" ? "All" : `${item}d`}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-mute">{stats.rangeNote} Unrealized {money(openPnl)} is not included in realized.</p>
            </Card>
          ) : null}

          {section === "plane" ? (
            <>
              <Card>
                <Eyebrow>Environments</Eyebrow>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex items-center justify-between gap-3"><span>Paper</span><Pill>Running here</Pill></li>
                  <li className="flex items-center justify-between gap-3 text-mute"><span>Test</span><Pill tone="ember">Locked</Pill></li>
                  <li className="flex items-center justify-between gap-3 text-mute"><span>Mainnet</span><Pill tone="ember">Locked</Pill></li>
                </ul>
                <p className="mt-3 text-xs text-mute">Test stays locked because Jupiter compatibility is not established. Mainnet stays locked until the release gates pass and you explicitly authorize a pilot.</p>
                <p className="mt-3 font-mono text-xs">{version?.commit ?? "Commit not injected in this process"}</p>
                <button type="button" className={`${ghost} mt-4 w-full`} onClick={() => void checkHealth()}>Run health check</button>
                {desk.healthNote ? <p className="mt-2 text-sm text-mute">{desk.healthNote}</p> : null}
                {desk.health ? (
                  <ul className="mt-3 space-y-1 text-sm">
                    <li>Database {desk.health.database}</li>
                    <li>Auth {desk.health.auth}</li>
                    <li>Jupiter HTTP {desk.health.jupiterRead ?? "no response"} · read probe only</li>
                    <li>Feed {desk.feedState}</li>
                    <li>Worker {desk.health.worker}</li>
                    <li>Risk engine running on the paper book</li>
                  </ul>
                ) : null}
              </Card>
              <Card>
                <Eyebrow>Authority</Eyebrow>
                <p className="mt-2 text-sm">The strategy engine proposes. The risk engine accepts or refuses. Nothing in the model can submit a transaction.</p>
                <ol className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  {PIPELINE.map((step) => (
                    <li key={step} className="rounded-xl bg-panel-2 px-3 py-2">{step}</li>
                  ))}
                </ol>
              </Card>
              <Card>
                <Eyebrow>Jupiter integration</Eyebrow>
                <p className="mt-2 text-sm">{JUPITER_STATUS.evidence}</p>
                <p className="mt-2 text-xs text-mute">{JUPITER_STATUS.slots}</p>
                <p className="mt-2 text-xs text-mute">{JUPITER_STATUS.workerNote}</p>
                <button type="button" className={`${danger} mt-4 w-full`} onClick={() => void recordLiveRefusal()}>
                  Request a live order
                </button>
                <p className="mt-2 text-xs text-mute">That request is refused and, if you are signed in, written to the account audit. It does not build a transaction.</p>
              </Card>
              <ul className="space-y-2">
                {SERVICES.map((service) => (
                  <li key={service.name} className="rounded-card border border-line bg-panel px-4 py-3">
                    <p className="text-sm font-medium">{service.name}</p>
                    <p className="text-xs text-mute">{service.owns}</p>
                    <p className="mt-1 text-sm text-mute">{service.runtime}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {section === "wallet" ? (
            <>
              <Card>
                <Eyebrow>Owner wallet</Eyebrow>
                <p className="mt-2 break-all font-mono text-sm">{desk.owner ?? "Not connected"}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" className={primary} onClick={() => void connectWallet()}>Connect</button>
                  <button type="button" className={ghost} onClick={() => void disconnectWallet()}>Disconnect</button>
                </div>
                {walletNote ? <p className="mt-3 text-sm text-mute">{walletNote}</p> : null}
              </Card>
              <Card>
                <Eyebrow>Paper session</Eyebrow>
                <p className="mt-2 text-sm">{sessionLabel(desk.session)}</p>
                <p className="mt-2 text-xs text-mute">{ASSUMPTIONS.session}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" className={primary} onClick={authorizePaperSession} disabled={desk.phase === "EMERGENCY"}>
                    Authorize
                  </button>
                  <button type="button" className={danger} onClick={revokePaperSession} disabled={!desk.session || desk.session.revokedAt != null}>
                    Revoke
                  </button>
                </div>
              </Card>
              <Card>
                <Eyebrow>Instruction policy</Eyebrow>
                <ul className="mt-3 space-y-2">
                  {PERMISSIONS.map((row) => (
                    <li key={row.instruction} className="flex items-start justify-between gap-3 text-sm">
                      <span>
                        <span className="block">{row.instruction.split("_").join(" ")}</span>
                        <span className="block text-xs text-mute">{row.note}</span>
                      </span>
                      <Pill tone={row.automation === "DENY" || row.automation === "OWNER" ? "ember" : "signal"}>{row.automation}</Pill>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card>
                <Eyebrow>Automation signer</Eyebrow>
                <p className="mt-2 text-sm">Not provisioned. A delegated signer would need program-scoped permissions, a spending ceiling, and a revoke path. This app does not generate or accept a seed phrase.</p>
                <button type="button" className={`${ghost} mt-4 w-full`} disabled>
                  <Lock className="mr-2 inline size-4" />
                  Arm mainnet
                </button>
                <p className="mt-3 text-xs text-ember">Locked until the release list is verified. Connected-wallet clicks are not enough for unattended trading.</p>
              </Card>
              <Card>
                <p className="text-xs text-mute">{ASSUMPTIONS.slots}</p>
              </Card>
            </>
          ) : null}

          {section === "lab" ? (
            <Card>
              <Eyebrow>In-sample walk · {desk.selected}</Eyebrow>
              <p className="mt-2 text-sm text-mute">Same rules as the live paper desk, replayed over the loaded 15-minute window. One window is not out-of-sample proof.</p>
              <button type="button" className={`${primary} mt-4 w-full`} onClick={runLab}>Run walk</button>
              <button
                type="button"
                className={`${ghost} mt-2 w-full`}
                onClick={() => {
                  if (!feed) {
                    setWalkNote("No feed loaded.");
                    return;
                  }
                  const split = compareWindows(feed, desk.settings);
                  setWalkNote(split.ok ? `Sample ${split.sampleBars} bars, net ${money(split.sample.net)}. Holdout ${split.holdoutBars} bars, net ${money(split.holdout.net)}. ${split.note}` : split.reason);
                }}
              >
                Compare holdout
              </button>
              {walkNote ? <p className="mt-3 text-xs text-mute">{walkNote}</p> : null}
              {desk.backtest ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Fact label="Trades" value={String(desk.backtest.trades)} />
                  <Fact label="Wins" value={String(desk.backtest.wins)} />
                  <Fact label="Net" value={money(desk.backtest.net)} />
                  <Fact label="Fees" value={money(desk.backtest.fees)} />
                  <Fact label="Funding" value={money(desk.backtest.funding)} />
                  <Fact label="Max DD" value={signedPct(-desk.backtest.maxDrawdownPct)} />
                </div>
              ) : null}
              {desk.backtest ? <p className="mt-3 text-xs text-mute">{desk.backtest.note}</p> : null}
            </Card>
          ) : null}

          {section === "risk" ? (
            <>
              <Card>
                <Eyebrow>Balanced ceiling</Eyebrow>
                <p className="mt-2 text-sm text-mute">These are maximums. A slider can only tighten them. The model cannot move them.</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Fact label="Risk / trade" value={`${desk.settings.riskPerTradePct}%`} />
                  <Fact label="Daily stop" value={`${desk.settings.maxDailyLossPct}%`} />
                  <Fact label="Drawdown" value={`${desk.settings.maxDrawdownPct}%`} />
                  <Fact label="Leverage" value={`${desk.settings.maxLeverage.toFixed(1)}×`} />
                </div>
                <p className="mt-3 text-xs text-mute">Size = equity × risk fraction ÷ stop distance, then cut for fees, collateral, and liquidation room.</p>
              </Card>
              <Card>
                <Eyebrow>Refused by policy</Eyebrow>
                <ul className="mt-2 space-y-1 text-sm text-mute">
                  <li>No averaging down.</li>
                  <li>No martingale sizing.</li>
                  <li>No unlimited compounding.</li>
                  <li>No new trade in emergency, or after the session is revoked.</li>
                  <li>No entry on a stale feed.</li>
                </ul>
              </Card>
              <Card>
                <Eyebrow>Inside the ceiling</Eyebrow>
              <div className="mt-4 space-y-4">
                <Slider label="Risk per trade %" min={HARD.riskPerTradePct.min} max={HARD.riskPerTradePct.max} step={0.05} value={desk.settings.riskPerTradePct} onChange={(value) => patchSettings({ riskPerTradePct: value })} />
                <Slider label="Entry score" min={HARD.entryThreshold.min} max={HARD.entryThreshold.max} step={1} value={desk.settings.entryThreshold} onChange={(value) => patchSettings({ entryThreshold: value })} />
                <Slider label="Max leverage" min={HARD.maxLeverage.min} max={HARD.maxLeverage.max} step={0.1} value={desk.settings.maxLeverage} onChange={(value) => patchSettings({ maxLeverage: value })} />
                <Slider label="Collateral %" min={HARD.maxCollateralPct.min} max={HARD.maxCollateralPct.max} step={1} value={desk.settings.maxCollateralPct} onChange={(value) => patchSettings({ maxCollateralPct: value })} />
                <Slider label="Daily loss %" min={HARD.maxDailyLossPct.min} max={HARD.maxDailyLossPct.max} step={0.1} value={desk.settings.maxDailyLossPct} onChange={(value) => patchSettings({ maxDailyLossPct: value })} />
                <Slider label="Drawdown %" min={HARD.maxDrawdownPct.min} max={HARD.maxDrawdownPct.max} step={0.5} value={desk.settings.maxDrawdownPct} onChange={(value) => patchSettings({ maxDrawdownPct: value })} />
                <Slider label="Max positions" min={HARD.maxPositions.min} max={HARD.maxPositions.max} step={1} value={desk.settings.maxPositions} onChange={(value) => patchSettings({ maxPositions: value })} />
                <Slider label="Cooldown bars" min={HARD.cooldownBars.min} max={HARD.cooldownBars.max} step={1} value={desk.settings.cooldownBars} onChange={(value) => patchSettings({ cooldownBars: value })} />
              </div>
              </Card>
            </>
          ) : null}

          {section === "activity" ? (
            <Card>
              <Eyebrow>Journal</Eyebrow>
              <ul className="mt-3 space-y-3">
                {desk.book.journal.length === 0 ? <li className="text-sm text-mute">No actions yet.</li> : null}
                {desk.book.journal.slice().reverse().slice(0, 40).map((event) => (
                  <li key={event.id}>
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-mute">{formatDeskTime(event.ts, desk.prefs.timezone)} · {event.market} · {event.kind}{event.pnlUsd != null ? ` · ${money(event.pnlUsd)}` : ""}</p>
                    <p className="text-sm text-mute">{event.detail}</p>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          {section === "settings" ? (
            <SettingsBoard
              user={user}
              pending={isPending}
              cloudNote={desk.cloudNote}
              settings={desk.settings}
              prefs={desk.prefs}
              market={desk.selected}
              version={version}
              health={desk.health}
              healthNote={desk.healthNote}
              confirm={confirm === "reset" || confirm === "peak" || confirm === "emergency" ? confirm : null}
              onMarket={selectMarket}
              onSettings={patchSettings}
              onPrefs={patchPrefs}
              onSaveBook={() => void saveCloud()}
              onSavePrefs={() => void savePrefsToAccount()}
              onExport={() => {
                const blob = new Blob([JSON.stringify(paperExport(desk.book), null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "gods-paper-book.json";
                link.click();
                URL.revokeObjectURL(url);
              }}
              onRefresh={() => void refreshFeeds()}
              onHealth={() => void checkHealth()}
              onConfirm={setConfirm}
              onReset={() => {
                resetBook();
                setConfirm(null);
              }}
              onPeak={() => {
                resetPeak();
                setConfirm(null);
              }}
              onEmergency={() => {
                operatorEmergency();
                setConfirm(null);
              }}
            />
          ) : null}

          {section === "release" ? (
            <>
              <Card>
                <Eyebrow>Production acceptance</Eyebrow>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">{counts.verified}/18</p>
                <p className="text-sm text-mute">Verified means a check was reproduced against the real Jupiter path. None are.</p>
                <p className="mt-2 break-all font-mono text-xs">{version?.commit ?? "Commit not injected in this process"}</p>
                <button
                  type="button"
                  className={`${ghost} mt-4 w-full`}
                  onClick={() => setProbes(runDeskProbes())}
                >
                  Run paper probes
                </button>
                {desk.probes ? (
                  <p className="mt-3 text-sm text-mute">
                    Last paper probes {desk.probes.passed}/{desk.probes.total}. Paper probes are not release verification.
                  </p>
                ) : null}
              </Card>
              <Card>
                <Eyebrow>Locked configuration</Eyebrow>
                <ul className="mt-2 space-y-2 text-sm text-mute">
                  <li>Environments: paper runs. Test and mainnet stay locked.</li>
                  <li>Wallet: owner connect is display-only. The paper session is not a signer.</li>
                  <li>Risk: Balanced ceiling. Nothing adaptive can loosen it.</li>
                </ul>
              </Card>
              <Card>
                <Eyebrow>Release gates</Eyebrow>
                <ul className="mt-3 space-y-3">
                  {RELEASE_GATES.map((gate) => (
                    <li key={gate.id}>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium">{gate.title}</p>
                        <Pill tone={gate.state === "NOT_VERIFIED" ? "ember" : "signal"}>{gate.state === "PAPER_ONLY" ? "Paper" : "Open"}</Pill>
                      </div>
                      <p className="mt-1 text-xs text-mute">{gate.note}</p>
                    </li>
                  ))}
                </ul>
              </Card>
              <ul className="space-y-2">
                {ACCEPTANCE.map((item) => (
                  <li key={item.id} className="rounded-card border border-line bg-panel px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium">{item.title}</p>
                      <Pill tone={item.status === "BLOCKED" ? "ember" : "signal"}>{item.status}</Pill>
                    </div>
                    <p className="mt-1 text-xs text-mute">{item.note}</p>
                  </li>
                ))}
              </ul>
              {probes.length > 0 ? (
                <Card>
                  <Eyebrow>Probe detail</Eyebrow>
                  <ul className="mt-2 space-y-1 text-xs text-mute">
                    {probes.map((probe) => (
                      <li key={probe.name}>{probe.pass ? "Pass" : "Fail"} · {probe.name}</li>
                    ))}
                  </ul>
                </Card>
              ) : null}
            </>
          ) : null}

          {confirm === "stop" && section !== "settings" ? (
            <Confirm
              copy="Disarm the scanner and close paper positions that still have a fresh mark?"
              onYes={() => {
                stopAll();
                setConfirm(null);
              }}
              onNo={() => setConfirm(null)}
            />
          ) : null}
          {desk.phase === "EMERGENCY" ? (
            <button type="button" className={danger} onClick={acknowledgeEmergency}>Acknowledge emergency</button>
          ) : null}
        </main>
      </div>

      <nav className="dock fixed inset-x-0 bottom-0 z-30 border-t border-line bg-void md:hidden">
        <div className="grid grid-cols-5">
          {NAV.map((item) => (
            <button key={item.id} type="button" onClick={() => go(item.id)} className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${section === item.id ? "text-signal" : "text-mute"}`}>
              <item.icon className="size-5" />
              {item.label}
            </button>
          ))}
          <button type="button" onClick={() => setMore(true)} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-mute">
            <Settings className="size-5" />
            More
          </button>
        </div>
      </nav>

      {more ? (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-void px-4 py-5">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
            <h2 className="text-lg font-semibold">Desk</h2>
            <button type="button" className={ghost} onClick={() => setMore(false)}>Close</button>
          </div>
          <div className="mx-auto mt-4 grid w-full max-w-3xl gap-2">
            {MORE.map((item) => (
              <button key={item.id} type="button" onClick={() => go(item.id)} className="flex min-h-14 items-center justify-between rounded-card border border-line bg-panel px-4 text-left">
                <span>
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="block text-xs text-mute">{item.note}</span>
                </span>
                <item.icon className="size-4 text-mute" />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Controls({
  confirm,
  setConfirm,
  phase,
  sessionOn,
}: {
  confirm: "stop" | "reset" | "peak" | "closeAll" | "emergency" | null;
  setConfirm: (value: "stop" | "reset" | "peak" | "closeAll" | "emergency" | null) => void;
  phase: string;
  sessionOn: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {phase === "SCANNING" || phase === "MONITORING" ? (
        <button type="button" className={ghost} onClick={pausePaper}>Pause</button>
      ) : sessionOn ? (
        <button type="button" className={primary} onClick={armPaper} disabled={phase === "EMERGENCY"}>
          <Play className="mr-2 inline size-4" />
          Start
        </button>
      ) : (
        <button type="button" className={primary} onClick={authorizePaperSession} disabled={phase === "EMERGENCY"}>
          Authorize
        </button>
      )}
      {confirm === "stop" ? null : (
        <button type="button" className={danger} onClick={() => setConfirm("stop")}>
          <Square className="mr-2 inline size-4" />
          Stop all
        </button>
      )}
    </div>
  );
}

function Confirm({ copy, onYes, onNo }: { copy: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="rounded-card border border-ember bg-panel p-4">
      <p className="text-sm">{copy}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className={danger} onClick={onYes}>Confirm</button>
        <button type="button" className={ghost} onClick={onNo}>Cancel</button>
      </div>
    </div>
  );
}

function sessionLabel(session: PaperSession | null): string {
  if (!session) return "Session off";
  if (session.revokedAt != null) return "Session revoked";
  const left = session.expiresAt - Date.now();
  if (left <= 0) return "Session expired";
  const hours = Math.floor(left / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  return `Session ${hours}h ${minutes}m`;
}

function Card({ children }: { children: ReactNode }) {
  return <section className="rounded-card border border-line bg-panel p-4">{children}</section>;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs uppercase tracking-wide text-mute">{children}</p>;
}

function Pill({ children, tone = "signal" }: { children: ReactNode; tone?: "signal" | "ember" }) {
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs ${tone === "ember" ? "border-ember text-ember" : "border-signal text-signal"}`}>
      {children}
    </span>
  );
}

function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="rounded-xl bg-panel-2 px-2 py-2">
      <p className="text-xs text-mute">{label}</p>
      <p className={`font-mono text-sm tabular-nums ${className ?? "text-ink"}`}>{value}</p>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-mute">{label}</dt>
      <dd className="font-mono text-sm tabular-nums">{value}</dd>
    </div>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  const width = Math.min(50, Math.abs(value) * 50);
  const positive = value >= 0;
  return (
    <div className="grid grid-cols-[6.5rem_1fr_2.2rem] items-center gap-2">
      <span className="text-xs text-mute">{label}</span>
      <span className="relative h-1.5 rounded-full bg-panel-2">
        <span
          className={`absolute top-0 h-1.5 rounded-full ${positive ? "bg-signal" : "bg-ember"}`}
          style={{ width: `${width}%`, left: positive ? "50%" : `${50 - width}%` }}
        />
      </span>
      <span className="text-right font-mono text-xs tabular-nums">{Math.round(value * 100)}</span>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-signal">{Number(value.toFixed(2))}</span>
      </span>
      <input
        className="gods-range w-full"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

const primary = "min-h-11 rounded-card bg-signal px-4 text-sm font-semibold text-void disabled:opacity-40";
const ghost = "min-h-11 rounded-card border border-line bg-panel px-4 text-sm font-medium text-ink disabled:opacity-40";
const danger = "min-h-11 rounded-card border border-ember bg-void px-4 text-sm font-medium text-ember disabled:opacity-40";
