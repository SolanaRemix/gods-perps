import { useSyncExternalStore } from "react";
import { interpretDesk, loadMarkets, pullCloudBook, pushCloudBook, refuseLiveTrade, loadDeskPrefs, saveDeskPrefs, readDeskHealth } from "./api";
import {
  ACCEPTANCE,
  SESSION_MS,
  type Book,
  type Decision,
  DEFAULT_SETTINGS,
  type Feed,
  type JournalEvent,
  type MarketId,
  type Phase,
  type Settings,
  type Side,
  clampSettings,
  closeMarket,
  dayKey,
  emptyBook,
  equityOf,
  flattenAll,
  manualEntry,
  marksFrom,
  previewDecisions,
  protectionLock,
  runBacktest,
  runProbes,
  sessionActive,
  tick,
  type BacktestResult,
  type PaperSession,
} from "./engine";
import { clampPrefs, DEFAULT_PREFS, type DeskPrefs } from "./prefs";
import type { HealthReport } from "./health";

const KEY = "gods-perps-book-v1";

export type FeedState = "LOADING" | "LIVE" | "DOWN";

type Persisted = {
  book: Book;
  phase: Phase;
  settings: Settings;
  brief: string | null;
  probes: { at: number; passed: number; total: number } | null;
  selected: MarketId;
  session: PaperSession | null;
  prefs: DeskPrefs;
};

export type DeskState = Persisted & {
  feeds: Feed[];
  feedState: FeedState;
  feedNote: string;
  decisions: Decision[];
  banner: string | null;
  owner: string | null;
  session: PaperSession | null;
  cloudNote: string | null;
  backtest: BacktestResult | null;
  hydrated: boolean;
  health: HealthReport | null;
  healthNote: string | null;
};

function initial(): DeskState {
  return {
    book: emptyBook(0),
    phase: "DISARMED",
    settings: DEFAULT_SETTINGS,
    brief: null,
    probes: null,
    selected: "SOL",
    feeds: [],
    feedState: "LOADING",
    feedNote: "",
    decisions: [],
    banner: null,
    owner: null,
    session: null,
    prefs: DEFAULT_PREFS,
    cloudNote: null,
    backtest: null,
    hydrated: false,
    health: null,
    healthNote: null,
  };
}

let state: DeskState = initial();
const serverState: DeskState = initial();
const listeners = new Set<() => void>();
let cloudOn = false;
let pullStarted = false;
let cloudRevision: string | null = null;

function emit() {
  for (const listener of listeners) listener();
}

function persist() {
  if (typeof localStorage === "undefined") return;
  const payload: Persisted = {
    book: state.book,
    phase: state.phase,
    settings: state.settings,
    brief: state.brief,
    probes: state.probes,
    selected: state.selected,
    session: state.session,
    prefs: state.prefs,
  };
  localStorage.setItem(KEY, JSON.stringify(payload));
}

function commit(next: DeskState, save = true) {
  state = next;
  emit();
  if (save && state.hydrated) persist();
}

function isSession(value: unknown): value is PaperSession {
  if (!value || typeof value !== "object") return false;
  const session = value as PaperSession;
  return typeof session.id === "string" && typeof session.authorizedAt === "number" && typeof session.expiresAt === "number";
}

function isBook(value: unknown): value is Book {
  if (!value || typeof value !== "object") return false;
  const book = value as Book;
  return typeof book.cash === "number" && Array.isArray(book.positions) && Array.isArray(book.journal);
}

export function hydrate() {
  if (state.hydrated) return;
  let next = { ...state, hydrated: true, book: emptyBook(Date.now()) };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Persisted>;
      if (isBook(parsed.book)) {
        const settings = clampSettings(parsed.settings);
        let phase: Phase = parsed.phase ?? "DISARMED";
        let banner: string | null = null;
        if (phase === "SCANNING" || phase === "MONITORING") {
          phase = parsed.book.positions.length ? "PAUSED" : "DISARMED";
          banner = "Desk reloaded. Scanning stays off until you start it again, so a refresh cannot trade by itself.";
        }
        next = {
          ...next,
          book: {
            ...emptyBook(Date.now()),
            ...parsed.book,
            positions: parsed.book.positions ?? [],
            journal: parsed.book.journal ?? [],
            intents: parsed.book.intents ?? [],
            curve: parsed.book.curve?.length ? parsed.book.curve : [{ t: Date.now(), eq: parsed.book.cash }],
            lastCloseBar: parsed.book.lastCloseBar ?? {},
          },
          phase,
          settings,
          brief: typeof parsed.brief === "string" ? parsed.brief : null,
          probes: parsed.probes ?? null,
          selected: parsed.selected === "BTC" || parsed.selected === "ETH" ? parsed.selected : "SOL",
          session: isSession(parsed.session) ? parsed.session : null,
          prefs: clampPrefs(parsed.prefs),
          banner,
        };
      }
    }
  } catch {
    next.banner = "Saved book could not be read. Starting a fresh paper book.";
  }
  commit(next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDesk() {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}

export function setCloudEnabled(on: boolean) {
  cloudOn = on;
  if (on) void maybePull();
}

async function rememberRevision() {
  try {
    const row = await pullCloudBook();
    if (row.ok && !row.empty) cloudRevision = row.updatedAt;
  } catch {
    // Keep the revision from the last successful read.
  }
}

async function maybePull() {
  if (!cloudOn || pullStarted || !state.hydrated) return;
  pullStarted = true;
  if (state.book.journal.length > 0 || state.book.positions.length > 0) {
    await rememberRevision();
    await pullPrefs();
    return;
  }
  try {
    const row = await pullCloudBook();
    if (!row.ok || row.empty) {
      await pullPrefs();
      return;
    }
    const book = JSON.parse(row.book) as Book;
    const journalRaw = JSON.parse(row.journal) as JournalEvent[];
    const settings = clampSettings(JSON.parse(row.settings) as Settings);
    if (!isBook(book)) {
      await pullPrefs();
      return;
    }
    const journal = Array.isArray(journalRaw) ? journalRaw : book.journal;
    commit({
      ...state,
      book: {
        ...book,
        journal,
        positions: book.positions ?? [],
        intents: book.intents ?? [],
      },
      settings,
      phase: "DISARMED",
      cloudNote: "Loaded the saved paper book. Scanning stays off.",
      banner: "Account book loaded. Nothing is armed.",
    });
    cloudRevision = row.updatedAt;
  } catch {
    commit({ ...state, cloudNote: "Account book could not be loaded." }, false);
  }
  await pullPrefs();
}

export function patchPrefs(patch: Partial<DeskPrefs>) {
  const prefs = clampPrefs({ ...state.prefs, ...patch });
  commit({
    ...state,
    prefs,
    book: append(state.book, {
      ts: Date.now(),
      kind: "SYSTEM",
      market: "BOOK",
      title: "Desk preference saved",
      detail: `Close confirmation ${prefs.confirmClose ? "on" : "off"}. Time zone ${prefs.timezone}. Stored on this device.`,
    }),
  });
}

export async function savePrefsToAccount() {
  if (!cloudOn) {
    commit({ ...state, cloudNote: "Sign in to save preferences to the account. They are already stored on this device." });
    return;
  }
  try {
    const saved = await saveDeskPrefs({ data: state.prefs });
    commit({
      ...state,
      prefs: clampPrefs(saved.prefs),
      cloudNote: "Preferences saved to the account and read back.",
    });
  } catch {
    commit({ ...state, cloudNote: "Preference save failed. This device copy is unchanged." });
  }
}

async function pullPrefs() {
  if (!cloudOn) return;
  try {
    const row = await loadDeskPrefs();
    if (!row.ok || row.empty) return;
    commit({ ...state, prefs: clampPrefs(row.prefs) });
  } catch {
    commit({ ...state, cloudNote: "Account preferences could not be loaded. This device copy is still in use." }, false);
  }
}

export async function checkHealth() {
  if (!cloudOn) {
    commit({ ...state, healthNote: "Sign in to run the account health check. Market data can still refresh." });
    return;
  }
  try {
    const row = await readDeskHealth();
    commit({ ...state, health: row.health, healthNote: "Health check finished. It did not place an order." });
  } catch {
    commit({ ...state, health: null, healthNote: "Health check failed." });
  }
}

export function closeAllPaper() {
  const now = Date.now();
  const book = flattenAll(state.book, state.feeds, now, "Close all paper");
  commit({
    ...state,
    book,
    phase: state.phase === "EMERGENCY" ? "EMERGENCY" : book.positions.length ? state.phase : state.phase === "MONITORING" ? "SCANNING" : state.phase,
    banner: "Close-all ran against paper marks. Positions with a stale mark were left open.",
  });
}

export function operatorEmergency() {
  const now = Date.now();
  const book = flattenAll(state.book, state.feeds, now, "Emergency flatten");
  commit({
    ...state,
    book: append(book, {
      ts: now,
      kind: "RISK",
      market: "BOOK",
      title: "Emergency stop",
      detail: "New paper entries are blocked. This does not close a live Jupiter position, because this build cannot open one.",
    }),
    phase: "EMERGENCY",
    banner: "Emergency stop is on. New paper entries are blocked. This cannot protect a live position.",
  });
}

export async function saveCloud() {
  if (!cloudOn) {
    commit({ ...state, cloudNote: "Sign in to save this book to the account." });
    return;
  }
  try {
    const saved = await pushCloudBook({
      data: {
        book: JSON.stringify({ ...state.book, journal: [] }),
        settings: JSON.stringify(state.settings),
        journal: JSON.stringify(state.book.journal.slice(-200)),
        expectedUpdatedAt: cloudRevision,
      },
    });
    if (!saved.ok) {
      commit({ ...state, cloudNote: "Account save was rejected because another save is newer. Reload the account book before writing again." });
      return;
    }
    cloudRevision = saved.updatedAt;
    commit({
      ...state,
      settings: clampSettings(JSON.parse(saved.settings)),
      cloudNote: "Paper book saved. Risk ceilings were clamped on the server and read back.",
    });
  } catch {
    commit({ ...state, cloudNote: "Account save failed. The book is still on this device." });
  }
}

export async function refreshFeeds() {
  try {
    const bundle = await loadMarkets();
    const now = Date.now();
    const decisions = previewDecisions(bundle.markets, state.book, state.settings, now);
    const live = bundle.markets.some((market) => !market.error && market.candles.length > 0);
    commit({
      ...state,
      feeds: bundle.markets,
      feedState: live ? "LIVE" : "DOWN",
      feedNote: bundle.note,
      decisions,
      banner: live ? state.banner : "Market feed is down. Entries and exits stay frozen.",
    });
  } catch {
    commit({
      ...state,
      feedState: "DOWN",
      feedNote: "Market feed failed.",
      banner: "Market feed is down. Entries and exits stay frozen.",
    });
  }
}

export function runArmedTick() {
  if (!state.hydrated) return;
  if (state.phase !== "SCANNING" && state.phase !== "MONITORING" && state.phase !== "PAUSED") return;
  if (state.feedState !== "LIVE") return;
  const now = Date.now();
  const live = sessionActive(state.session, now);
  let phase = state.phase;
  let banner = state.banner;
  if (!live && (phase === "SCANNING" || phase === "MONITORING")) {
    phase = "PAUSED";
    banner = "Paper session ended. New entries stopped. Stops still run while this screen is open.";
  }
  const stepped = tick({
    book: state.book,
    phase,
    settings: state.settings,
    feeds: state.feeds,
    now,
    allowEntries: live && (phase === "SCANNING" || phase === "MONITORING"),
  });
  commit({
    ...state,
    book: stepped.book,
    phase: stepped.phase,
    decisions: stepped.decisions,
    banner: stepped.phase === "EMERGENCY" ? stepped.note : banner,
  });
}

export function authorizePaperSession() {
  if (state.phase === "EMERGENCY") {
    commit({ ...state, banner: "Acknowledge the emergency lock before authorizing a session." });
    return;
  }
  const now = Date.now();
  const session: PaperSession = {
    id: `paper-${now.toString(36)}`,
    authorizedAt: now,
    expiresAt: now + SESSION_MS,
    revokedAt: null,
  };
  commit({
    ...state,
    session,
    banner: "Paper session authorized for 12 hours on this device. It cannot sign, transfer, or arm mainnet.",
    book: append(state.book, {
      ts: now,
      kind: "SYSTEM",
      market: "BOOK",
      title: "Paper session authorized",
      detail: "Owner authorized a 12-hour paper session. No key was created.",
    }),
  });
}

export function revokePaperSession() {
  const now = Date.now();
  if (!state.session) {
    commit({ ...state, banner: "No paper session to revoke." });
    return;
  }
  const phase: Phase = state.phase === "EMERGENCY" ? "EMERGENCY" : state.book.positions.length ? "PAUSED" : "DISARMED";
  commit({
    ...state,
    session: { ...state.session, revokedAt: now },
    phase,
    banner: "Paper session revoked. New entries are off. Open paper stops still run on a fresh mark.",
    book: append(state.book, {
      ts: now,
      kind: "SYSTEM",
      market: "BOOK",
      title: "Paper session revoked",
      detail: "Owner revoked the session. Automation cannot open a new paper position.",
    }),
  });
}

export function armPaper() {
  const lock = protectionLock(state.book, state.settings, marksFrom(state.feeds));
  if (state.phase === "EMERGENCY") {
    commit({ ...state, banner: "Acknowledge the emergency lock before arming." });
    return;
  }
  if (!sessionActive(state.session)) {
    commit({ ...state, banner: "Authorize a paper session first. The scanner will not start without it." });
    return;
  }
  if (lock) {
    commit({ ...state, banner: `${lock}. Scanning stays off.` });
    return;
  }
  const phase: Phase = state.book.positions.length ? "MONITORING" : "SCANNING";
  commit({
    ...state,
    phase,
    banner: "Paper scan is on for this screen only. No Solana transaction will be sent.",
    book: append(state.book, {
      ts: Date.now(),
      kind: "SYSTEM",
      market: "BOOK",
      title: "Paper scan armed",
      detail: "Session scanner started under the Balanced ceiling. Live execution remains locked.",
    }),
  });
}

export function pausePaper() {
  if (state.phase === "EMERGENCY") return;
  commit({
    ...state,
    phase: "PAUSED",
    banner: "Paused. Open paper positions still honor stops while the feed is fresh.",
  });
}

export function stopAll() {
  const now = Date.now();
  const book = flattenAll(state.book, state.feeds, now, "Stop all");
  commit({
    ...state,
    book: append(book, {
      ts: now,
      kind: "SYSTEM",
      market: "BOOK",
      title: "Scanner disarmed",
      detail: "Stop all. Live execution was already locked.",
    }),
    phase: "DISARMED",
    banner: "Scanner disarmed. Paper positions that had a fresh mark were closed.",
  });
}

export function closeOne(market: MarketId) {
  const book = closeMarket(state.book, state.feeds, market, Date.now(), "Manual close");
  const phase: Phase =
    state.phase === "EMERGENCY" ? "EMERGENCY" : book.positions.length ? state.phase : state.phase === "MONITORING" ? "SCANNING" : state.phase;
  commit({ ...state, book, phase });
}

export function requestManual(side: Side) {
  if (!sessionActive(state.session)) {
    commit({ ...state, banner: "Authorize a paper session before a manual paper order. It still will not sign Solana." });
    return;
  }
  const feed = state.feeds.find((item) => item.market === state.selected);
  if (!feed) {
    commit({ ...state, banner: "No feed for that market yet." });
    return;
  }
  const result = manualEntry({
    book: state.book,
    phase: state.phase,
    settings: state.settings,
    feed,
    feeds: state.feeds,
    now: Date.now(),
    side,
  });
  commit({
    ...state,
    book: result.book,
    phase: result.phase,
    decisions: previewDecisions(state.feeds, result.book, state.settings, Date.now()),
    banner: result.decision.action === "OPEN" ? "Manual paper order accepted." : result.decision.reasons[0] ?? "Manual order refused.",
  });
}

export function selectMarket(market: MarketId) {
  commit({ ...state, selected: market });
}

export function patchSettings(patch: Partial<Settings>) {
  commit({ ...state, settings: clampSettings({ ...state.settings, ...patch }) });
}

export function acknowledgeEmergency() {
  if (state.phase !== "EMERGENCY") return;
  commit({
    ...state,
    phase: "DISARMED",
    banner: "Emergency acknowledged. Scanning stays off. Reset the peak if you intend to arm again.",
  });
}

export function resetPeak() {
  const now = Date.now();
  const equity = equityOf(state.book, marksFrom(state.feeds));
  commit({
    ...state,
    book: append(
      { ...state.book, peakEquity: equity, dayStartEquity: equity, dayKey: dayKey(now) },
      {
        ts: now,
        kind: "RISK",
        market: "BOOK",
        title: "Operator reset the peak",
        detail: "Peak and day baseline set to current paper equity. This is not a strategy action and does not arm scanning.",
      },
    ),
    banner: "Peak reset to current paper equity. Scanning is still off.",
  });
}

export function resetBook() {
  const now = Date.now();
  commit({
    ...state,
    book: append(emptyBook(now), {
      ts: now,
      kind: "SYSTEM",
      market: "BOOK",
      title: "Paper book reset",
      detail: `New ${moneySafe()} paper book. Prior paper results were discarded on this device.`,
    }),
    phase: "DISARMED",
    backtest: null,
    banner: "Fresh paper book. Nothing is armed.",
  });
}

function moneySafe(): string {
  return "$10,000";
}

function append(book: Book, event: Omit<JournalEvent, "id">): Book {
  return {
    ...book,
    journal: [
      ...book.journal,
      { ...event, id: `j${event.ts.toString(36)}-${book.journal.length}` },
    ].slice(-300),
  };
}

export function runLab() {
  const feed = state.feeds.find((item) => item.market === state.selected);
  if (!feed || feed.candles.length < 90) {
    commit({ ...state, banner: "Need a full candle window before the in-sample walk." });
    return;
  }
  const backtest = runBacktest(feed, state.settings);
  commit({ ...state, backtest, banner: null });
}

export function runDeskProbes() {
  const results = runProbes();
  const passed = results.filter((probe) => probe.pass).length;
  commit({
    ...state,
    probes: { at: Date.now(), passed, total: results.length },
    banner:
      passed === results.length
        ? "Paper probes passed. That is not mainnet verification."
        : "A paper probe failed. See the release list — nothing is verified.",
    book: append(state.book, {
      ts: Date.now(),
      kind: "SYSTEM",
      market: "BOOK",
      title: "Paper probes",
      detail: results.map((probe) => `${probe.pass ? "pass" : "fail"}: ${probe.name} (${probe.detail})`).join(" | "),
    }),
  });
  return results;
}

export async function askInterpreter() {
  const lines = state.decisions.map((decision) => {
    const vote = decision.analysis?.votes;
    return `${decision.market} score ${decision.score} action ${decision.action} reasons ${decision.reasons.slice(0, 3).join("; ")} votes ${vote ? JSON.stringify(vote) : "n/a"}`;
  });
  const snapshot = [
    "GODS Jupiter Perps. Paper control plane. Mainnet locked.",
    `Phase ${state.phase}. Feed ${state.feedState}.`,
    state.feedNote,
    `Open positions ${state.book.positions.length}.`,
    ...lines,
    "Do not recommend bypassing the risk engine.",
  ].join("\n");
  try {
    const result = await interpretDesk({ data: { snapshot } });
    if (!result.ok) {
      commit({ ...state, banner: result.error });
      return;
    }
    commit({ ...state, brief: result.text, banner: null });
  } catch {
    commit({ ...state, banner: "AI read needs an account session, and it still cannot place a trade." });
  }
}

export async function recordLiveRefusal() {
  if (!cloudOn) {
    commit({
      ...state,
      banner: "Live execution is blocked. Sign in if you want that refusal written to the account audit.",
    });
    return;
  }
  try {
    const result = await refuseLiveTrade({
      data: { environment: "MAINNET", idempotencyKey: `block-${Date.now().toString(36)}` },
    });
    commit({
      ...state,
      banner: "Live order refused. No transaction was built or signed.",
      cloudNote: result.reasons[0] ?? "Blocked.",
    });
  } catch {
    commit({ ...state, banner: "The audit write failed. Live execution is still blocked." });
  }
}

export function acceptanceSummary() {
  const verified = ACCEPTANCE.filter((item) => item.status === "VERIFIED").length;
  const implemented = ACCEPTANCE.filter((item) => item.status === "IMPLEMENTED").length;
  return { verified, implemented, total: ACCEPTANCE.length };
}

export function setOwner(owner: string | null) {
  commit({ ...state, owner }, false);
}
