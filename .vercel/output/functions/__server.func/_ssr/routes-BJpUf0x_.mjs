import { o as __toESM } from "../_runtime.mjs";
import { f as require_jsx_runtime, p as require_react, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Settings, c as Play, d as Layers, f as Gauge, h as Activity, i as Shield, l as Pause, m as ChartLine, o as ScrollText, p as FlaskConical, r as Square, s as Radio, t as Wallet, u as Lock } from "../_libs/lucide-react.mjs";
import { i as ResponsiveContainer, n as YAxis, r as Area, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { i as signOut, t as authClient } from "./client-LM-FwMph.mjs";
import { a as hasGateSessionMarker } from "./server-DqH2RxgB.mjs";
import { n as authMiddleware, t as JUPITER_STATUS } from "./production-Dqi4eV-7.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { t as Mark } from "./mark-VqsFe7N5.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BJpUf0x_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	return useSessionUserState();
}
function useSessionUserState() {
	const { data, isPending } = authClient.useSession();
	const id = data?.user.id;
	const displayName = data?.user.name ?? null;
	const primaryEmail = data?.user.email ?? null;
	const profileImageUrl = data?.user.image ?? null;
	const user = (0, import_react.useMemo)(() => id ? {
		id,
		displayName,
		primaryEmail,
		profileImageUrl,
		isDevFallback: false
	} : null, [
		id,
		displayName,
		primaryEmail,
		profileImageUrl
	]);
	return (0, import_react.useMemo)(() => ({
		user,
		isPending
	}), [user, isPending]);
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var BAR_MS = 9e5;
var PAPER_START = 1e4;
var STRATEGY_VERSION = "balanced-v1.0";
var SESSION_MS = 432e5;
function sessionActive(session, now = Date.now()) {
	if (!session || session.revokedAt != null) return false;
	return now < session.expiresAt;
}
var BALANCED = {
	name: "Balanced",
	riskPerTradePct: .5,
	maxDailyLossPct: 2,
	maxDrawdownPct: 6,
	maxLeverage: 3,
	note: "Pilot engineering profile. Not a forecast and not a promise of profit."
};
var WEIGHTS = {
	trend: .25,
	momentum: .2,
	volume: .15,
	structure: .15,
	volatility: .1,
	liquidity: .1,
	funding: .05
};
var HARD = {
	entryThreshold: {
		min: 64,
		max: 88
	},
	maxLeverage: {
		min: 1.1,
		max: BALANCED.maxLeverage
	},
	maxCollateralPct: {
		min: 5,
		max: 15
	},
	maxDailyLossPct: {
		min: 1,
		max: BALANCED.maxDailyLossPct
	},
	maxDrawdownPct: {
		min: 4,
		max: BALANCED.maxDrawdownPct
	},
	maxPositions: {
		min: 1,
		max: 2
	},
	cooldownBars: {
		min: 2,
		max: 8
	},
	riskPerTradePct: {
		min: .25,
		max: BALANCED.riskPerTradePct
	}
};
var DEFAULT_SETTINGS = {
	entryThreshold: 74,
	maxLeverage: BALANCED.maxLeverage,
	maxCollateralPct: 10,
	maxDailyLossPct: BALANCED.maxDailyLossPct,
	maxDrawdownPct: BALANCED.maxDrawdownPct,
	maxPositions: 1,
	cooldownBars: 3,
	riskPerTradePct: BALANCED.riskPerTradePct
};
var ASSUMPTIONS = {
	prices: "15-minute candles from Coinbase, checked against Kraken when both respond. This is not the Jupiter perps oracle.",
	funding: "Funding is the OKX USDT-perp 8-hour rate, used only as a holding-cost proxy. It is not Jupiter borrow interest.",
	fees: `Paper fills assume 6 bps open, 6 bps close, and 4 bps slippage. Not a live Jupiter schedule.`,
	slots: "Jupiter user docs (2026-12-21) say six positions, one per SOL, ETH, and BTC side. An official agent skill says nine. This desk has not read a position account and allows one paper position by default.",
	session: "A paper session lasts 12 hours in this browser, then new entries stop. Stops can still run. There is no unattended cloud worker and no mainnet signer.",
	layers: "The Perps HTTP API is published as OpenAPI 0.0.1. This build does not call its write routes and does not submit an on-chain instruction."
};
function clamp(n, lo, hi) {
	return Math.max(lo, Math.min(hi, n));
}
function clampSettings(input) {
	const s = {
		...DEFAULT_SETTINGS,
		...input ?? {}
	};
	return {
		entryThreshold: clamp(num(s.entryThreshold, 74), HARD.entryThreshold.min, HARD.entryThreshold.max),
		maxLeverage: clamp(num(s.maxLeverage, BALANCED.maxLeverage), HARD.maxLeverage.min, HARD.maxLeverage.max),
		maxCollateralPct: clamp(num(s.maxCollateralPct, 10), HARD.maxCollateralPct.min, HARD.maxCollateralPct.max),
		maxDailyLossPct: clamp(num(s.maxDailyLossPct, BALANCED.maxDailyLossPct), HARD.maxDailyLossPct.min, HARD.maxDailyLossPct.max),
		maxDrawdownPct: clamp(num(s.maxDrawdownPct, BALANCED.maxDrawdownPct), HARD.maxDrawdownPct.min, HARD.maxDrawdownPct.max),
		maxPositions: Math.round(clamp(num(s.maxPositions, 1), HARD.maxPositions.min, HARD.maxPositions.max)),
		cooldownBars: Math.round(clamp(num(s.cooldownBars, 3), HARD.cooldownBars.min, HARD.cooldownBars.max)),
		riskPerTradePct: clamp(num(s.riskPerTradePct, BALANCED.riskPerTradePct), HARD.riskPerTradePct.min, HARD.riskPerTradePct.max)
	};
}
function num(v, fallback) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : fallback;
}
function emptyBook(now = 0) {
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
		curve: [{
			t: now,
			eq: PAPER_START
		}],
		intents: []
	};
}
function dayKey(now) {
	return new Date(now).toISOString().slice(0, 10);
}
function emaSeries(values, period) {
	const k = 2 / (period + 1);
	const out = [];
	let prev = values[0] ?? 0;
	for (let i = 0; i < values.length; i++) {
		prev = i === 0 ? values[i] : values[i] * k + prev * (1 - k);
		out.push(prev);
	}
	return out;
}
function rsi(values, period = 14) {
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
function atr(candles, period = 14) {
	if (candles.length < period + 1) return null;
	const trs = [];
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
function macdHist(values) {
	if (values.length < 40) return null;
	const fast = emaSeries(values, 12);
	const slow = emaSeries(values, 26);
	const line = values.map((_, i) => fast[i] - slow[i]);
	const signal = emaSeries(line, 9);
	return line[line.length - 1] - signal[signal.length - 1];
}
function vwap(candles) {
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
function feedStale(feed, now) {
	if (!feed) return "no market feed";
	if (feed.error) return feed.error;
	if (!feed.mark || feed.mark <= 0) return "mark missing";
	if (feed.candles.length < 60) return "not enough candles";
	if (now - feed.fetchedAt > 12e4) return "quote is stale";
	if (now - feed.candles[feed.candles.length - 1].t > 15e5) return "candles are stale";
	return null;
}
function analyze(feed, now) {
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
	else if (atrValue > 0) trend = clamp((ema9 - ema21) / atrValue, -.45, .45);
	let rsiScore = clamp((rsiValue - 50) / 18, -1, 1);
	if ((rsiValue > 78 || rsiValue < 22) && !(rsiValue > 78 && trend > .5 || rsiValue < 22 && trend < -.5)) rsiScore *= .35;
	const macdScore = hist > 0 ? 1 : hist < 0 ? -1 : 0;
	const momentum = clamp(.6 * rsiScore + .4 * macdScore, -1, 1);
	const volSlice = feed.candles.slice(-21);
	const lastVol = volSlice[volSlice.length - 1]?.v ?? 0;
	const prevVols = volSlice.slice(0, -1);
	const volSma = prevVols.reduce((a, c) => a + c.v, 0) / Math.max(1, prevVols.length);
	const barDir = last ? Math.sign(last.c - last.o) || Math.sign(trend) : 0;
	const ratio = volSma > 0 ? lastVol / volSma : 1;
	const volume = barDir * clamp((ratio - .75) / 1.1, 0, 1);
	const structure = structureScore(feed.candles);
	const standDown = atrPct > .04 || atrPct < .0012 || !Number.isFinite(atrPct);
	const volatility = standDown ? 0 : Math.sign(trend) * .55;
	const rangePct = last && last.c > 0 ? (last.h - last.l) / last.c : 0;
	const liquidity = atrPct > 0 && rangePct > atrPct * 3.2 || standDown ? 0 : Math.sign(trend) * .7;
	const fundingScore = feed.fundingRate == null ? 0 : clamp(-feed.fundingRate / 4e-4, -1, 1);
	const scores = {
		trend,
		momentum,
		volume,
		structure,
		volatility,
		liquidity,
		funding: fundingScore
	};
	const weighted = WEIGHTS.trend * trend + WEIGHTS.momentum * momentum + WEIGHTS.volume * volume + WEIGHTS.structure * structure + WEIGHTS.volatility * volatility + WEIGHTS.liquidity * liquidity + WEIGHTS.funding * fundingScore;
	const composite = Math.round(clamp(weighted, -1, 1) * 100);
	const prior = feed.candles.slice(-21, -1);
	const priorHigh = prior.reduce((m, c) => Math.max(m, c.h), -1e400);
	const priorLow = prior.reduce((m, c) => Math.min(m, c.l), 1e400);
	const breakout = last && last.c > priorHigh && ratio > 1 ? 1 : last && last.c < priorLow && ratio > 1 ? -1 : 0;
	const votes = {
		trend: Math.abs(trend) > .6 ? trend > 0 ? 1 : -1 : 0,
		momentum: Math.abs(momentum) > .4 ? momentum > 0 ? 1 : -1 : 0,
		breakout,
		meanReversion: rsiValue < 28 && trend > -.8 ? 1 : rsiValue > 72 && trend < .8 ? -1 : 0,
		volatility: standDown ? "STAND_DOWN" : "CLEAR"
	};
	const regime = standDown ? atrPct > .04 ? "VOLATILE" : "THIN" : Math.abs(trend) > .6 ? "TREND" : "RANGE";
	const reasons = [];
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
		bar
	};
}
function structureScore(candles) {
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
	if (hh) return .35;
	if (ll) return -.35;
	return 0;
}
function agreement(votes, side) {
	const want = side === "LONG" ? 1 : -1;
	const core = [
		votes.trend,
		votes.momentum,
		votes.breakout
	].filter((v) => v === want).length;
	return {
		core,
		total: core + (votes.meanReversion === want ? 1 : 0)
	};
}
function pricePnl(position, mark) {
	const dir = position.side === "LONG" ? 1 : -1;
	return (mark - position.entry) / position.entry * position.sizeUsd * dir;
}
function equityOf(book, marks) {
	let eq = book.cash;
	for (const p of book.positions) {
		eq += p.collateralUsd;
		const mark = marks[p.market];
		if (mark && mark > 0) eq += pricePnl(p, mark) - p.fundingUsd;
	}
	return eq;
}
function marksFrom(feeds) {
	const marks = {};
	for (const f of feeds) if (f.mark && f.mark > 0 && !f.error) marks[f.market] = f.mark;
	return marks;
}
function breach(book, settings, equity) {
	if (book.dayStartEquity > 0) {
		if ((book.dayStartEquity - equity) / book.dayStartEquity >= settings.maxDailyLossPct / 100) return `daily loss limit ${settings.maxDailyLossPct}% hit`;
	}
	if (book.peakEquity > 0) {
		if ((book.peakEquity - equity) / book.peakEquity >= settings.maxDrawdownPct / 100) return `drawdown limit ${settings.maxDrawdownPct}% hit`;
	}
	return null;
}
function protectionLock(book, settings, marks) {
	return breach(book, clampSettings(settings), equityOf(book, marks));
}
function planOrder(analysis, market, side, book, settings, marks, mode) {
	const reasons = [];
	if (!analysis.ok) reasons.push(...analysis.reasons);
	if (analysis.votes.volatility === "STAND_DOWN") reasons.push("volatility agent stands down");
	const score = analysis.composite;
	const aligned = side === "LONG" ? score : -score;
	if (mode === "AUTO" && aligned < settings.entryThreshold) reasons.push(`score ${score} is inside the no-trade band (±${settings.entryThreshold})`);
	if (mode === "MANUAL" && aligned < 0) reasons.push("manual request fights the current score");
	const votes = agreement(analysis.votes, side);
	if (mode === "AUTO" && votes.core < 2) reasons.push("fewer than two core strategies agree");
	if (book.positions.some((p) => p.market === market)) reasons.push("this market already has a paper position");
	if (book.positions.length >= settings.maxPositions) reasons.push("position cap reached");
	if (book.positions.some((p) => p.side === side)) reasons.push("correlated exposure — one position per direction");
	const bar = analysis.bar;
	const closed = book.lastCloseBar[market];
	if (closed != null && bar <= closed + (settings.cooldownBars - 1) * 9e5) reasons.push("cooldown after the last close — no same-bar reentry");
	const equity = equityOf(book, marks);
	const lock = breach(book, settings, equity);
	if (lock) reasons.push(lock);
	const mark = analysis.mark;
	const stopDistPct = clamp(1.6 * analysis.atr / Math.max(mark, 1e-9), .006, .05);
	if (.0016 > stopDistPct * .5) reasons.push("fees and slippage would eat the stop");
	let notional = equity * (settings.riskPerTradePct / 100) / stopDistPct;
	const leverage = clamp(settings.maxLeverage, 1.1, settings.maxLeverage);
	let collateral = notional / leverage;
	const collar = equity * (settings.maxCollateralPct / 100);
	if (collateral > collar) {
		collateral = collar;
		notional = collateral * leverage;
	}
	const cashRoom = Math.max(0, book.cash * .92);
	if (collateral > cashRoom) {
		collateral = cashRoom;
		notional = collateral * leverage;
	}
	if (collateral < 10) reasons.push("collateral would be under the $10 floor");
	if (notional < 20) reasons.push("notional too small after risk limits");
	if (.9 / leverage < Math.max(.08, stopDistPct * 1.8)) reasons.push("liquidation distance is inside the desk floor");
	if (leverage - settings.maxLeverage > 1e-9) reasons.push("leverage above the hard cap");
	const unique = [...new Set(reasons.filter(Boolean))];
	if (unique.length) return {
		ok: false,
		reasons: unique,
		order: null
	};
	const entry = side === "LONG" ? mark * 1.0004 : mark * .9996;
	const stop = side === "LONG" ? entry * (1 - stopDistPct) : entry * (1 + stopDistPct);
	const takeProfit = side === "LONG" ? entry * (1 + stopDistPct * 2.2) : entry * (1 - stopDistPct * 2.2);
	const openFeeUsd = notional * 6e-4;
	const strategy = analysis.votes.breakout === (side === "LONG" ? 1 : -1) ? "breakout" : Math.abs(analysis.scores.trend) > .6 ? "trend" : "momentum";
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
			strategyVersion: STRATEGY_VERSION
		}
	};
}
function round2(n) {
	return Math.round(n * 100) / 100;
}
function withMarket(analysis, market) {
	return Object.assign(analysis, { market });
}
function decideMarket(feed, book, settings, marks, now, mode, forceSide) {
	const analysis = withMarket(analyze(feed, now), feed.market);
	if (!analysis.ok || analysis.stale) return {
		market: feed.market,
		action: "NO_TRADE",
		side: null,
		score: analysis.composite,
		reasons: analysis.reasons.length ? analysis.reasons : ["feed not usable"],
		analysis,
		order: null
	};
	const side = forceSide ?? (analysis.composite >= 0 ? "LONG" : "SHORT");
	const existing = book.positions.find((p) => p.market === feed.market);
	if (existing) return {
		market: feed.market,
		action: "HOLD",
		side: existing.side,
		score: analysis.composite,
		reasons: ["position already open — management only"],
		analysis,
		order: null
	};
	const plan = planOrder(analysis, feed.market, side, book, settings, marks, mode);
	if (!plan.ok || !plan.order) return {
		market: feed.market,
		action: "NO_TRADE",
		side,
		score: analysis.composite,
		reasons: plan.reasons,
		analysis,
		order: null
	};
	return {
		market: feed.market,
		action: "OPEN",
		side,
		score: analysis.composite,
		reasons: plan.reasons,
		analysis,
		order: plan.order
	};
}
function journal(book, event) {
	const row = {
		id: event.id ?? `j${event.ts.toString(36)}-${book.journal.length}`,
		ts: event.ts,
		kind: event.kind,
		market: event.market,
		title: event.title,
		detail: event.detail,
		pnlUsd: event.pnlUsd
	};
	return {
		...book,
		journal: [...book.journal, row].slice(-300)
	};
}
function fingerprint(parts) {
	const raw = parts.join("|");
	let hash = 0x811c9dc5;
	for (let i = 0; i < raw.length; i++) {
		hash ^= raw.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return `fnv1a-${(hash >>> 0).toString(16)}`;
}
function intentKey(market, side, bar) {
	return `paper:${market}:${side}:${bar}`;
}
function rememberIntent(book, intent) {
	const intents = book.intents ?? [];
	if (intents.some((item) => item.key === intent.key)) return book;
	return {
		...book,
		intents: [...intents, intent].slice(-80)
	};
}
function filledIntent(book, key) {
	return (book.intents ?? []).some((item) => item.key === key && item.status === "SIMULATED");
}
var PERMISSIONS = [
	{
		instruction: "READ_BALANCE",
		automation: "ALLOW",
		note: "Read the paper book."
	},
	{
		instruction: "READ_POSITIONS",
		automation: "ALLOW",
		note: "Read paper positions. Not chain state."
	},
	{
		instruction: "OPEN_PERP",
		automation: "ALLOW",
		note: "Only after the risk engine accepts, and only as a paper fill."
	},
	{
		instruction: "INCREASE_PERP",
		automation: "DENY",
		note: "No averaging down and no automatic size increase."
	},
	{
		instruction: "DECREASE_PERP",
		automation: "ALLOW",
		note: "Full close only. Partial reduce is not built."
	},
	{
		instruction: "CLOSE_PERP",
		automation: "ALLOW",
		note: "Close stays available when entries are paused."
	},
	{
		instruction: "PAY_FEE",
		automation: "LIMITED",
		note: "Paper fee model only. No token transfer."
	},
	{
		instruction: "TRANSFER",
		automation: "DENY",
		note: "No arbitrary transfer."
	},
	{
		instruction: "CHANGE_OWNER",
		automation: "DENY",
		note: "Owner authority cannot be changed here."
	},
	{
		instruction: "WITHDRAW",
		automation: "DENY",
		note: "No treasury withdrawal."
	},
	{
		instruction: "CHANGE_RISK",
		automation: "OWNER",
		note: "Only the person at this desk, and only inside the Balanced ceiling."
	},
	{
		instruction: "REVOKE_SESSION",
		automation: "OWNER",
		note: "Revoke is owner-only."
	}
];
function policyDecision(instruction, riskApproved) {
	if (instruction === "TRANSFER" || instruction === "CHANGE_OWNER" || instruction === "WITHDRAW" || instruction === "INCREASE_PERP") return {
		allow: false,
		reason: PERMISSIONS.find((row) => row.instruction === instruction)?.note ?? "denied"
	};
	if (instruction === "CHANGE_RISK" || instruction === "REVOKE_SESSION") return {
		allow: false,
		reason: "Owner action. The strategy engine cannot do this."
	};
	if ((instruction === "OPEN_PERP" || instruction === "DECREASE_PERP" || instruction === "CLOSE_PERP") && !riskApproved && instruction === "OPEN_PERP") return {
		allow: false,
		reason: "Risk engine has not authorized the entry."
	};
	if (instruction === "PAY_FEE" && !riskApproved) return {
		allow: false,
		reason: "Fees are charged only on an accepted paper fill."
	};
	return {
		allow: true,
		reason: "Paper policy permits this instruction."
	};
}
var SERVICES = [
	{
		name: "GODS API",
		owns: "Account and settings",
		runtime: "Saves the paper book when you are signed in."
	},
	{
		name: "Market data",
		owns: "Price snapshots",
		runtime: "Public spot candles. Not a Jupiter oracle."
	},
	{
		name: "AI orchestrator",
		owns: "A written read",
		runtime: "Can comment. Cannot size, sign, or override a refusal."
	},
	{
		name: "Strategy engine",
		owns: "Signals",
		runtime: "Deterministic votes on the open desk."
	},
	{
		name: "Risk engine",
		owns: "Authorization",
		runtime: "Balanced ceilings gate every paper entry."
	},
	{
		name: "Wallet service",
		owns: "Delegation policy",
		runtime: "Paper session only. No key is generated or stored."
	},
	{
		name: "Jupiter adapter",
		owns: "Protocol quotes",
		runtime: "Not called. Published API is still 0.0.1."
	},
	{
		name: "Execution",
		owns: "Fill lifecycle",
		runtime: "Paper fill in this tab. No Solana submission."
	},
	{
		name: "Position manager",
		owns: "Stops and targets",
		runtime: "Paper stops, including after entries are paused."
	},
	{
		name: "Reconciliation",
		owns: "Book versus chain",
		runtime: "Compares nothing on-chain. The paper book is the only ledger."
	},
	{
		name: "Analytics",
		owns: "Paper performance",
		runtime: "Fees, funding proxy, and drawdown on this book."
	}
];
var PIPELINE = [
	"Scan",
	"Signal",
	"Size",
	"Risk",
	"Simulate",
	"Paper fill",
	"Read back"
];
var RELEASE_GATES = [
	{
		id: "audit",
		title: "Repository audit",
		state: "NOT_VERIFIED",
		note: "No file-and-line audit report is attached to this build."
	},
	{
		id: "security",
		title: "Critical security findings closed",
		state: "NOT_VERIFIED",
		note: "No signer exists to audit. That is not the same as a passed audit."
	},
	{
		id: "wallet",
		title: "Wallet permissions tested on chain",
		state: "NOT_VERIFIED",
		note: "The matrix below is enforced for paper instructions only."
	},
	{
		id: "jupiter",
		title: "Jupiter instructions verified",
		state: "NOT_VERIFIED",
		note: "Program IDs, PDAs, and the 0.0.1 API were not executed."
	},
	{
		id: "testnet",
		title: "Test environment compatibility",
		state: "NOT_VERIFIED",
		note: "Test stays locked beside mainnet."
	},
	{
		id: "paper",
		title: "Paper behavior on this desk",
		state: "PAPER_ONLY",
		note: "Entries, stops, and probes run while this screen is open."
	},
	{
		id: "reconcile",
		title: "Execution and chain reconciliation",
		state: "NOT_VERIFIED",
		note: "There is no transaction to reconcile."
	},
	{
		id: "recovery",
		title: "Cloud recovery",
		state: "NOT_VERIFIED",
		note: "A refresh disarms scanning. It does not resume a worker."
	},
	{
		id: "owner",
		title: "Owner approval for mainnet policy",
		state: "NOT_VERIFIED",
		note: "Not requested and not granted."
	},
	{
		id: "pilot",
		title: "Small-capital live pilot",
		state: "NOT_VERIFIED",
		note: "Locked. Balanced risk is not a license to trade live."
	},
	{
		id: "ops",
		title: "Monitoring and emergency procedures",
		state: "PAPER_ONLY",
		note: "Daily loss, drawdown, and flatten work on the paper book only."
	}
];
function closePosition(book, position, mark, now, title) {
	const gross = pricePnl(position, mark);
	const closeFee = position.sizeUsd * 6e-4;
	const pnl = gross - position.fundingUsd - closeFee;
	const cash = book.cash + position.collateralUsd + gross - position.fundingUsd - closeFee;
	let next = {
		...book,
		cash,
		realized: book.realized + gross - position.openFeeUsd - position.fundingUsd - closeFee,
		fees: book.fees + closeFee,
		fundingPaid: book.fundingPaid + position.fundingUsd,
		positions: book.positions.filter((p) => p.id !== position.id),
		lastCloseBar: {
			...book.lastCloseBar,
			[position.market]: position.openedBar > 0 ? currentBar(mark, now, position) : now
		}
	};
	next = journal(next, {
		ts: now,
		kind: "CLOSE",
		market: position.market,
		title,
		detail: `${position.side} closed at ${mark.toFixed(4)}. Price PnL ${gross.toFixed(2)}, close fee ${closeFee.toFixed(2)}, funding ${position.fundingUsd.toFixed(2)}.`,
		pnlUsd: round2(pnl - position.openFeeUsd)
	});
	return next;
}
function currentBar(_mark, now, position) {
	return Math.max(position.openedBar, now);
}
function accrue(position, feed, now) {
	if (!feed || feed.fundingRate == null) return position;
	const hours = Math.max(0, now - position.lastFundingAt) / 36e5;
	const charge = position.sizeUsd * feed.fundingRate * (hours / 8);
	const signed = position.side === "LONG" ? charge : -charge;
	return {
		...position,
		fundingUsd: position.fundingUsd + signed,
		lastFundingAt: now
	};
}
function manage(position, feed, analysis) {
	const mark = feed.mark ?? analysis.mark;
	let trail = position.trail;
	if ((position.side === "LONG" ? (mark - position.entry) / position.entry : (position.entry - mark) / position.entry) >= position.stopDistPct) {
		const nextTrail = position.side === "LONG" ? mark - analysis.atr * 1.2 : mark + analysis.atr * 1.2;
		if (position.side === "LONG") trail = trail == null ? nextTrail : Math.max(trail, nextTrail);
		else trail = trail == null ? nextTrail : Math.min(trail, nextTrail);
	}
	const next = {
		...position,
		trail
	};
	if (position.side === "LONG" && mark <= position.stop) return {
		position: next,
		close: "Stop loss"
	};
	if (position.side === "SHORT" && mark >= position.stop) return {
		position: next,
		close: "Stop loss"
	};
	if (position.side === "LONG" && mark >= position.takeProfit) return {
		position: next,
		close: "Take profit"
	};
	if (position.side === "SHORT" && mark <= position.takeProfit) return {
		position: next,
		close: "Take profit"
	};
	if (trail != null && position.side === "LONG" && mark <= trail) return {
		position: next,
		close: "Trailing stop"
	};
	if (trail != null && position.side === "SHORT" && mark >= trail) return {
		position: next,
		close: "Trailing stop"
	};
	const flipSide = position.side === "LONG" ? "SHORT" : "LONG";
	const flipped = position.side === "LONG" ? analysis.composite <= -62 : analysis.composite >= 62;
	if (!analysis.stale && analysis.ok && flipped && agreement(analysis.votes, flipSide).core >= 2) return {
		position: next,
		close: "Signal invalidated"
	};
	return { position: next };
}
function pushCurve(book, now, equity) {
	const last = book.curve[book.curve.length - 1];
	if (last && now - last.t < 6e4 && Math.abs(last.eq - equity) < .01) return book;
	return {
		...book,
		curve: [...book.curve, {
			t: now,
			eq: round2(equity)
		}].slice(-360)
	};
}
function previewDecisions(feeds, book, settings, now) {
	const marks = marksFrom(feeds);
	return feeds.map((feed) => decideMarket(feed, book, settings, marks, now, "AUTO"));
}
function tick(input) {
	const settings = clampSettings(input.settings);
	let book = {
		...input.book,
		positions: input.book.positions.map((p) => ({ ...p })),
		lastCloseBar: { ...input.book.lastCloseBar },
		journal: input.book.journal.slice(),
		curve: input.book.curve.slice()
	};
	let phase = input.phase;
	const note = [];
	const feeds = input.feeds;
	const byMarket = new Map(feeds.map((f) => [f.market, f]));
	if (book.dayKey !== dayKey(input.now)) {
		const eq = equityOf(book, marksFrom(feeds));
		book = {
			...book,
			dayKey: dayKey(input.now),
			dayStartEquity: eq
		};
	}
	book = {
		...book,
		positions: book.positions.map((p) => accrue(p, byMarket.get(p.market), input.now))
	};
	for (const position of [...book.positions]) {
		const feed = byMarket.get(position.market);
		const stale = feedStale(feed, input.now);
		if (!feed || stale || !feed.mark) {
			note.push(`${position.market} management frozen (${stale ?? "no feed"})`);
			continue;
		}
		const managed = manage(position, feed, withMarket(analyze(feed, input.now), feed.market));
		book = {
			...book,
			positions: book.positions.map((p) => p.id === position.id ? managed.position : p)
		};
		if (managed.close) {
			const bar = feed.candles[feed.candles.length - 1]?.t ?? input.now;
			book = closePosition(book, managed.position, feed.mark, input.now, managed.close);
			book = {
				...book,
				lastCloseBar: {
					...book.lastCloseBar,
					[position.market]: bar
				}
			};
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
			detail: `${lock}. New entries stay blocked until you acknowledge and reset the peak.`
		});
		note.push(lock);
	}
	const decisions = previewDecisions(feeds, book, settings, input.now);
	const armed = phase === "SCANNING" || phase === "MONITORING";
	if (input.allowEntries && armed && phase !== "EMERGENCY") {
		const best = decisions.filter((d) => d.action === "OPEN" && d.order).sort((a, b) => Math.abs(b.score) - Math.abs(a.score))[0];
		if (best?.order) {
			const order = best.order;
			const bar = best.analysis?.bar ?? input.now;
			const key = intentKey(best.market, order.side, bar);
			const gate = policyDecision("OPEN_PERP", true);
			if (!gate.allow) note.push(gate.reason);
			else if (filledIntent(book, key)) note.push(`${best.market} intent already filled on this bar`);
			else {
				const position = {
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
					lastFundingAt: input.now
				};
				book = {
					...book,
					cash: book.cash - order.collateralUsd - order.openFeeUsd,
					fees: book.fees + order.openFeeUsd,
					positions: [...book.positions, position]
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
					fingerprint: fingerprint([
						key,
						order.sizeUsd.toFixed(2),
						order.strategy,
						STRATEGY_VERSION
					]),
					signature: null,
					status: "SIMULATED",
					readback: "PAPER_BOOK",
					detail: "Paper fill. No Solana signature."
				});
				book = journal(book, {
					ts: input.now,
					kind: "OPEN",
					market: best.market,
					title: `Paper ${order.side}`,
					detail: `${order.strategy} ${order.strategyVersion} score ${best.score}. Notional ${order.sizeUsd.toFixed(2)} at ${order.leverage.toFixed(1)}x. Collateral ${order.collateralUsd.toFixed(2)}. Stop ${order.stop.toFixed(4)}. This is not a Solana transaction.`
				});
				note.push(`opened paper ${order.side} ${best.market}`);
			}
		}
	}
	equity = equityOf(book, marksFrom(feeds));
	if (equity > book.peakEquity) book = {
		...book,
		peakEquity: equity
	};
	book = pushCurve(book, input.now, equity);
	if (phase !== "EMERGENCY" && phase !== "DISARMED" && phase !== "PAUSED") phase = book.positions.length ? "MONITORING" : "SCANNING";
	return {
		book,
		phase,
		decisions,
		note: note.join(" · ") || "scan complete"
	};
}
function manualEntry(input) {
	const settings = clampSettings(input.settings);
	const marks = marksFrom(input.feeds);
	const decision = decideMarket(input.feed, input.book, settings, marks, input.now, "MANUAL", input.side);
	if (input.phase === "EMERGENCY") return {
		book: journal(input.book, {
			ts: input.now,
			kind: "REJECT",
			market: input.feed.market,
			title: "Manual refused",
			detail: "Emergency lock is on."
		}),
		phase: input.phase,
		decision: {
			...decision,
			action: "NO_TRADE",
			order: null,
			reasons: ["emergency lock"]
		}
	};
	if (decision.action !== "OPEN" || !decision.order) {
		const bar = decision.analysis?.bar ?? input.now;
		let book = journal(input.book, {
			ts: input.now,
			kind: "REJECT",
			market: input.feed.market,
			title: "Manual refused",
			detail: decision.reasons.join(". ")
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
			fingerprint: fingerprint([
				"reject",
				input.feed.market,
				input.side,
				String(input.now)
			]),
			signature: null,
			status: "REJECTED",
			readback: "PAPER_BOOK",
			detail: decision.reasons[0] ?? "refused"
		});
		return {
			book,
			phase: input.phase,
			decision
		};
	}
	const gate = policyDecision("OPEN_PERP", true);
	if (!gate.allow) return {
		book: journal(input.book, {
			ts: input.now,
			kind: "REJECT",
			market: input.feed.market,
			title: "Manual refused",
			detail: gate.reason
		}),
		phase: input.phase,
		decision: {
			...decision,
			action: "NO_TRADE",
			order: null,
			reasons: [gate.reason]
		}
	};
	const applied = tick({
		book: input.book,
		phase: "SCANNING",
		settings,
		feeds: input.feeds.map((f) => f.market === input.feed.market ? input.feed : f),
		now: input.now,
		allowEntries: false
	});
	const order = decision.order;
	const position = {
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
		lastFundingAt: input.now
	};
	let book = applied.book;
	const bar = decision.analysis?.bar ?? input.now;
	const key = intentKey(input.feed.market, order.side, bar);
	if (book.positions.some((p) => p.market === input.feed.market) || filledIntent(book, key)) return {
		book,
		phase: applied.phase,
		decision: {
			...decision,
			action: "HOLD",
			reasons: ["managed before entry"]
		}
	};
	book = {
		...book,
		cash: book.cash - order.collateralUsd - order.openFeeUsd,
		fees: book.fees + order.openFeeUsd,
		positions: [...book.positions, position]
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
		fingerprint: fingerprint([
			key,
			order.sizeUsd.toFixed(2),
			"manual",
			STRATEGY_VERSION
		]),
		signature: null,
		status: "SIMULATED",
		readback: "PAPER_BOOK",
		detail: "Manual paper fill. No Solana signature."
	});
	book = journal(book, {
		ts: input.now,
		kind: "OPEN",
		market: input.feed.market,
		title: `Manual paper ${order.side}`,
		detail: `Risk engine accepted a manual paper order. Notional ${order.sizeUsd.toFixed(2)}. Not a Solana transaction.`
	});
	const phase = book.positions.length ? "MONITORING" : applied.phase;
	return {
		book,
		phase: input.phase === "DISARMED" ? "MONITORING" : phase,
		decision
	};
}
function closeMarket(book, feeds, market, now, title) {
	const position = book.positions.find((p) => p.market === market);
	if (!position) return book;
	const feed = feeds.find((f) => f.market === market);
	if (!feed?.mark || feedStale(feed, now)) return journal(book, {
		ts: now,
		kind: "REJECT",
		market,
		title: "Close frozen",
		detail: "Refusing to close on a stale mark."
	});
	const bar = feed.candles[feed.candles.length - 1]?.t ?? now;
	let next = closePosition(book, position, feed.mark, now, title);
	next = {
		...next,
		lastCloseBar: {
			...next.lastCloseBar,
			[market]: bar
		}
	};
	return next;
}
function flattenAll(book, feeds, now, title) {
	let next = book;
	for (const position of book.positions) next = closeMarket(next, feeds, position.market, now, title);
	return next;
}
function runBacktest(feed, settings) {
	const candles = feed.candles;
	if (candles.length < 90) return {
		trades: 0,
		wins: 0,
		net: 0,
		fees: 0,
		funding: 0,
		maxDrawdownPct: 0,
		endEquity: PAPER_START,
		note: "Need at least 90 candles in the loaded window."
	};
	let book = emptyBook(candles[80].t);
	let phase = "SCANNING";
	let peak = PAPER_START;
	let maxDd = 0;
	for (let i = 80; i < candles.length; i++) {
		const slice = candles.slice(0, i + 1);
		const bar = slice[slice.length - 1];
		const now = bar.t + BAR_MS - 1e3;
		const sample = {
			...feed,
			candles: slice,
			mark: bar.c,
			fetchedAt: now,
			error: null
		};
		const stepped = tick({
			book,
			phase,
			settings,
			feeds: [sample],
			now,
			allowEntries: true
		});
		book = stepped.book;
		phase = stepped.phase === "EMERGENCY" ? "EMERGENCY" : "SCANNING";
		if (phase === "EMERGENCY") break;
		const eq = equityOf(book, { [feed.market]: bar.c });
		peak = Math.max(peak, eq);
		maxDd = Math.max(maxDd, peak > 0 ? (peak - eq) / peak * 100 : 0);
	}
	const last = candles[candles.length - 1];
	if (book.positions.length && last) book = closeMarket(book, [{
		...feed,
		candles,
		mark: last.c,
		fetchedAt: last.t + BAR_MS,
		error: null
	}], feed.market, last.t + BAR_MS, "Backtest end flatten");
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
		note: "In-sample walk of this loaded 15-minute window with the same rules as the desk. Not out-of-sample. Not Jupiter fills. Not evidence of profit."
	};
}
function trendCandles(dir) {
	const out = [];
	let price = 100;
	for (let i = 0; i < 96; i++) {
		const o = price;
		price = price * (1 + dir * .0032);
		const c = price;
		out.push({
			t: 17e11 + i * BAR_MS,
			o,
			h: Math.max(o, c) * 1.0015,
			l: Math.min(o, c) * .9985,
			c,
			v: 400 + i * 18
		});
	}
	return out;
}
function feedFrom(candles, now, market = "SOL") {
	return {
		market,
		candles,
		mark: candles[candles.length - 1].c,
		fundingRate: 1e-4,
		fetchedAt: now,
		source: "probe",
		fundingSource: "probe",
		error: null
	};
}
function runProbes(now = 17000864e5) {
	const probes = [];
	const up = trendCandles(1);
	const down = trendCandles(-1);
	const upFeed = feedFrom(up, now);
	const upAnalysis = analyze(upFeed, now);
	probes.push({
		name: "Uptrend scores positive",
		pass: upAnalysis.composite > 40 && !upAnalysis.stale,
		detail: `composite ${upAnalysis.composite}, regime ${upAnalysis.regime}`
	});
	const downAnalysis = analyze(feedFrom(down, now), now);
	probes.push({
		name: "Downtrend scores negative",
		pass: downAnalysis.composite < -40,
		detail: `composite ${downAnalysis.composite}`
	});
	const stale = analyze({
		...upFeed,
		fetchedAt: now - 6e5
	}, now);
	probes.push({
		name: "Stale quote is not tradable",
		pass: stale.stale && !stale.ok,
		detail: stale.reasons.join("; ") || "no reason"
	});
	const settings = clampSettings(DEFAULT_SETTINGS);
	const first = tick({
		book: emptyBook(now),
		phase: "SCANNING",
		settings,
		feeds: [upFeed],
		now,
		allowEntries: true
	});
	probes.push({
		name: "Qualified scan opens one paper position",
		pass: first.book.positions.length === 1 && first.book.fees > 0 && first.book.cash < 1e4,
		detail: `positions ${first.book.positions.length}, fees ${first.book.fees.toFixed(2)}, score ${first.decisions[0]?.score}`
	});
	const second = tick({
		book: first.book,
		phase: "MONITORING",
		settings,
		feeds: [upFeed],
		now: now + 5e3,
		allowEntries: true
	});
	probes.push({
		name: "Same bar does not open a duplicate",
		pass: second.book.positions.length === 1,
		detail: `positions ${second.book.positions.length}`
	});
	const lev = first.book.positions[0]?.leverage ?? 99;
	probes.push({
		name: "Leverage stays inside the hard cap",
		pass: lev <= settings.maxLeverage + 1e-9 && lev >= 1.1,
		detail: `leverage ${lev}`
	});
	const positioned = first.book.positions[0];
	const stopped = {
		...upFeed,
		mark: positioned ? positioned.stop * .99 : 1,
		candles: up.map((c, i) => i === up.length - 1 ? {
			...c,
			c: positioned ? positioned.stop * .99 : c.c,
			l: positioned ? positioned.stop * .98 : c.l
		} : c)
	};
	const stopNow = now + BAR_MS;
	stopped.candles = stopped.candles.map((c, i) => i === stopped.candles.length - 1 ? {
		...c,
		t: stopNow
	} : c);
	stopped.fetchedAt = stopNow;
	const afterStop = tick({
		book: first.book,
		phase: "MONITORING",
		settings,
		feeds: [stopped],
		now: stopNow,
		allowEntries: true
	});
	probes.push({
		name: "Stop closes and does not reopen on that bar",
		pass: afterStop.book.positions.length === 0 && afterStop.book.journal.some((j) => j.title === "Stop loss"),
		detail: `positions ${afterStop.book.positions.length}`
	});
	const winner = first.book.positions[0];
	const tpMark = winner ? winner.takeProfit * 1.01 : 1;
	const tpFeed = {
		...upFeed,
		mark: tpMark,
		fetchedAt: stopNow,
		candles: up.map((c, i) => i === up.length - 1 ? {
			...c,
			t: stopNow,
			c: tpMark,
			h: tpMark * 1.001
		} : c)
	};
	const afterTp = tick({
		book: first.book,
		phase: "MONITORING",
		settings,
		feeds: [tpFeed],
		now: stopNow,
		allowEntries: false
	});
	probes.push({
		name: "Take profit closes",
		pass: afterTp.book.positions.length === 0 && afterTp.book.journal.some((j) => j.title === "Take profit"),
		detail: afterTp.book.journal.at(-1)?.title ?? "none"
	});
	const emergency = tick({
		book: {
			...emptyBook(now),
			cash: 9e3,
			dayStartEquity: 1e4,
			peakEquity: 1e4
		},
		phase: "SCANNING",
		settings,
		feeds: [upFeed],
		now,
		allowEntries: true
	});
	probes.push({
		name: "Drawdown limit refuses new risk",
		pass: emergency.phase === "EMERGENCY" && emergency.book.positions.length === 0,
		detail: emergency.note
	});
	const manual = manualEntry({
		book: emptyBook(now),
		phase: "DISARMED",
		settings,
		feed: {
			...upFeed,
			fetchedAt: now - 6e5
		},
		feeds: [{
			...upFeed,
			fetchedAt: now - 6e5
		}],
		now,
		side: "LONG"
	});
	probes.push({
		name: "Manual request cannot bypass a stale feed",
		pass: manual.book.positions.length === 0 && manual.book.journal.some((j) => j.kind === "REJECT"),
		detail: manual.decision.reasons.join("; ")
	});
	const loose = clampSettings({
		maxLeverage: 10,
		riskPerTradePct: 5,
		maxDailyLossPct: 20,
		maxDrawdownPct: 50
	});
	probes.push({
		name: "Balanced ceiling refuses a looser profile",
		pass: loose.maxLeverage === BALANCED.maxLeverage && loose.riskPerTradePct === BALANCED.riskPerTradePct && loose.maxDailyLossPct === BALANCED.maxDailyLossPct && loose.maxDrawdownPct === BALANCED.maxDrawdownPct,
		detail: `${loose.maxLeverage}x · ${loose.riskPerTradePct}% · day ${loose.maxDailyLossPct}% · dd ${loose.maxDrawdownPct}%`
	});
	const denied = [
		"TRANSFER",
		"WITHDRAW",
		"CHANGE_OWNER",
		"INCREASE_PERP"
	];
	probes.push({
		name: "Policy denies transfer, withdraw, owner change, and adds",
		pass: denied.every((instruction) => policyDecision(instruction, true).allow === false) && policyDecision("OPEN_PERP", false).allow === false && policyDecision("OPEN_PERP", true).allow === true,
		detail: denied.map((instruction) => `${instruction}:${policyDecision(instruction, true).allow}`).join(" ")
	});
	const opened = first.book.positions[0];
	const replay = tick({
		book: opened ? {
			...first.book,
			positions: [],
			cash: first.book.cash + opened.collateralUsd + opened.openFeeUsd
		} : first.book,
		phase: "SCANNING",
		settings,
		feeds: [upFeed],
		now: now + 1e3,
		allowEntries: true
	});
	probes.push({
		name: "A filled intent cannot open again on the same bar",
		pass: replay.book.positions.length === 0 && (first.book.intents ?? []).some((item) => item.status === "SIMULATED" && item.signature === null),
		detail: `replay positions ${replay.book.positions.length}, intents ${first.book.intents?.length ?? 0}`
	});
	return probes;
}
var ACCEPTANCE = [
	{
		id: "wallet",
		title: "Wallet signing and authorization security audit",
		status: "BLOCKED",
		note: "A paper session and an instruction matrix exist. No delegated signer is provisioned. No seed is stored. Nothing has been audited."
	},
	{
		id: "idl",
		title: "Jupiter Anchor IDL and program-address verification",
		status: "BLOCKED",
		note: "Official Perps API is marked 0.0.1. This build does not call it and does not submit Anchor instructions."
	},
	{
		id: "oracle",
		title: "Actual market and oracle account verification",
		status: "BLOCKED",
		note: "Prices are spot candles, not Jupiter oracle accounts."
	},
	{
		id: "lifecycle",
		title: "SOL, BTC and ETH position lifecycle tests",
		status: "BLOCKED",
		note: "No on-chain open, increase, decrease, or close."
	},
	{
		id: "sides",
		title: "Long and short execution tests",
		status: "BLOCKED",
		note: "Paper long and short only."
	},
	{
		id: "size",
		title: "Position increase, decrease and full-close tests",
		status: "BLOCKED",
		note: "Paper full-close exists. Increase and partial close are not implemented."
	},
	{
		id: "tpsl",
		title: "Take-profit and stop-loss verification",
		status: "BLOCKED",
		note: "Paper stops exist. They are not verified against Jupiter positions."
	},
	{
		id: "liq",
		title: "Liquidation and collateral safety tests",
		status: "BLOCKED",
		note: "Liquidation distance is an approximation, not a protocol simulation."
	},
	{
		id: "dup",
		title: "Duplicate transaction prevention",
		status: "IMPLEMENTED",
		note: "A paper intent key blocks a second fill on the same signal bar. There is still no Solana transaction layer."
	},
	{
		id: "rpc",
		title: "RPC timeout and transaction recovery tests",
		status: "BLOCKED",
		note: "No Solana RPC trading path."
	},
	{
		id: "restart",
		title: "Restart without duplicate trades",
		status: "BLOCKED",
		note: "The paper book is stored on this device. A restart cannot double-send a transaction because it sends none."
	},
	{
		id: "limits",
		title: "Trading limits and emergency stop",
		status: "IMPLEMENTED",
		note: "Balanced ceilings: 0.5% risk, 2% daily loss, 6% drawdown, 3× leverage. Paper only. Sliders cannot loosen them."
	},
	{
		id: "backtest",
		title: "Backtesting with fees, funding and slippage",
		status: "IMPLEMENTED",
		note: "In-sample on the loaded window, using the fee and funding proxies disclosed on the desk."
	},
	{
		id: "oos",
		title: "Out-of-sample strategy validation",
		status: "BLOCKED",
		note: "Not done. Do not treat the in-sample walk as validation."
	},
	{
		id: "paper",
		title: "Continuous paper trading",
		status: "IMPLEMENTED",
		note: "Scans while this screen is open. It is not a 24/7 cloud process."
	},
	{
		id: "pilot",
		title: "Mainnet small-capital controlled pilot",
		status: "BLOCKED",
		note: "Live execution is locked. There is no pilot."
	},
	{
		id: "reconcile",
		title: "On-chain transaction and database reconciliation",
		status: "BLOCKED",
		note: "Account save stores the paper book only. It does not reconcile chain state."
	},
	{
		id: "dr",
		title: "Monitoring, alerts and disaster recovery",
		status: "BLOCKED",
		note: "No pager, no worker health check, no disaster failover."
	}
];
function money(n) {
	if (!Number.isFinite(n)) return "$0.00";
	const sign = n < 0 ? "-" : "";
	const [whole, frac] = Math.abs(n).toFixed(2).split(".");
	return `${sign}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${frac}`;
}
function px(n) {
	if (!Number.isFinite(n)) return "—";
	const digits = n >= 100 ? 2 : n >= 1 ? 3 : 4;
	const [whole, frac] = n.toFixed(digits).split(".");
	return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${frac}`;
}
function signedPct(n, digits = 2) {
	if (!Number.isFinite(n)) return "0.00%";
	return `${n > 0 ? "+" : ""}${n.toFixed(digits)}%`;
}
function tone(n) {
	if (n > 1e-7) return "text-signal";
	if (n < -1e-7) return "text-ember";
	return "text-mute";
}
function bps(n) {
	if (n == null || !Number.isFinite(n)) return "n/a";
	return `${(n * 1e4).toFixed(2)} bps`;
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var loadMarkets = createServerFn({ method: "POST" }).handler(createSsrRpc("bb1b0dbe1b3e1ab91a0351aaa5e79ca0bdca9134aac230f56675f0f4cd1773b1"));
var interpretDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input || typeof input.snapshot !== "string" || input.snapshot.length < 20 || input.snapshot.length > 6e3) throw new Error("Snapshot rejected");
	return { snapshot: input.snapshot };
}).handler(createSsrRpc("c78297182a2e2dae978dae09bc33c012fcb71dfaf70dd2f8866524f6af53e431"));
function asPayload(input) {
	if (!input || typeof input.book !== "string" || typeof input.settings !== "string" || typeof input.journal !== "string") throw new Error("Book payload rejected");
	if (input.book.length > 12e4 || input.settings.length > 8e3 || input.journal.length > 12e4) throw new Error("Book payload is too large");
	JSON.parse(input.book);
	JSON.parse(input.settings);
	JSON.parse(input.journal);
	return input;
}
var pushCloudBook = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(asPayload).handler(createSsrRpc("d8c9960a16921c596c421818c854839afa263ba807d9cc10f2b984d3f9dbc99e"));
var pullCloudBook = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("5e942045279ee45813bd0bc520951e6deab2833eeb500143b4ef123167646779"));
var refuseLiveTrade = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const key = input?.idempotencyKey;
	if (typeof key !== "string" || key.length < 8 || key.length > 80) throw new Error("Idempotency key rejected");
	return {
		environment: typeof input.environment === "string" ? input.environment.slice(0, 32) : "MAINNET",
		idempotencyKey: key
	};
}).handler(createSsrRpc("bf0f13981207d28d92d2ce4ca67f342e49f19774d519105088a760a8205e0cde"));
var KEY = "gods-perps-book-v1";
function initial() {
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
		cloudNote: null,
		backtest: null,
		hydrated: false
	};
}
var state = initial();
var serverState = initial();
var listeners = /* @__PURE__ */ new Set();
var cloudOn = false;
var pullStarted = false;
function emit() {
	for (const listener of listeners) listener();
}
function persist() {
	if (typeof localStorage === "undefined") return;
	const payload = {
		book: state.book,
		phase: state.phase,
		settings: state.settings,
		brief: state.brief,
		probes: state.probes,
		selected: state.selected,
		session: state.session
	};
	localStorage.setItem(KEY, JSON.stringify(payload));
}
function commit(next, save = true) {
	state = next;
	emit();
	if (save && state.hydrated) persist();
}
function isSession(value) {
	if (!value || typeof value !== "object") return false;
	const session = value;
	return typeof session.id === "string" && typeof session.authorizedAt === "number" && typeof session.expiresAt === "number";
}
function isBook(value) {
	if (!value || typeof value !== "object") return false;
	const book = value;
	return typeof book.cash === "number" && Array.isArray(book.positions) && Array.isArray(book.journal);
}
function hydrate() {
	if (state.hydrated) return;
	let next = {
		...state,
		hydrated: true,
		book: emptyBook(Date.now())
	};
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (isBook(parsed.book)) {
				const settings = clampSettings(parsed.settings);
				let phase = parsed.phase ?? "DISARMED";
				let banner = null;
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
						curve: parsed.book.curve?.length ? parsed.book.curve : [{
							t: Date.now(),
							eq: parsed.book.cash
						}],
						lastCloseBar: parsed.book.lastCloseBar ?? {}
					},
					phase,
					settings,
					brief: typeof parsed.brief === "string" ? parsed.brief : null,
					probes: parsed.probes ?? null,
					selected: parsed.selected === "BTC" || parsed.selected === "ETH" ? parsed.selected : "SOL",
					session: isSession(parsed.session) ? parsed.session : null,
					banner
				};
			}
		}
	} catch {
		next.banner = "Saved book could not be read. Starting a fresh paper book.";
	}
	commit(next);
}
function subscribe(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
function useDesk() {
	return (0, import_react.useSyncExternalStore)(subscribe, () => state, () => serverState);
}
function setCloudEnabled(on) {
	cloudOn = on;
	if (on) maybePull();
}
async function maybePull() {
	if (!cloudOn || pullStarted || !state.hydrated) return;
	pullStarted = true;
	if (state.book.journal.length > 0 || state.book.positions.length > 0) return;
	try {
		const row = await pullCloudBook();
		if (!row.ok || row.empty) return;
		const book = JSON.parse(row.book);
		const journalRaw = JSON.parse(row.journal);
		const settings = clampSettings(JSON.parse(row.settings));
		if (!isBook(book)) return;
		const journal = Array.isArray(journalRaw) ? journalRaw : book.journal;
		commit({
			...state,
			book: {
				...book,
				journal,
				positions: book.positions ?? [],
				intents: book.intents ?? []
			},
			settings,
			phase: "DISARMED",
			cloudNote: "Loaded the saved paper book. Scanning stays off.",
			banner: "Account book loaded. Nothing is armed."
		});
	} catch {
		commit({
			...state,
			cloudNote: "Account book could not be loaded."
		}, false);
	}
}
async function saveCloud() {
	if (!cloudOn) {
		commit({
			...state,
			cloudNote: "Sign in to save this book to the account."
		});
		return;
	}
	try {
		await pushCloudBook({ data: {
			book: JSON.stringify({
				...state.book,
				journal: []
			}),
			settings: JSON.stringify(state.settings),
			journal: JSON.stringify(state.book.journal.slice(-200))
		} });
		commit({
			...state,
			cloudNote: "Paper book saved to the account. This does not start a cloud worker."
		});
	} catch {
		commit({
			...state,
			cloudNote: "Account save failed. The book is still on this device."
		});
	}
}
async function refreshFeeds() {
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
			banner: live ? state.banner : "Market feed is down. Entries and exits stay frozen."
		});
	} catch {
		commit({
			...state,
			feedState: "DOWN",
			feedNote: "Market feed failed.",
			banner: "Market feed is down. Entries and exits stay frozen."
		});
	}
}
function runArmedTick() {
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
		allowEntries: live && (phase === "SCANNING" || phase === "MONITORING")
	});
	commit({
		...state,
		book: stepped.book,
		phase: stepped.phase,
		decisions: stepped.decisions,
		banner: stepped.phase === "EMERGENCY" ? stepped.note : banner
	});
}
function authorizePaperSession() {
	if (state.phase === "EMERGENCY") {
		commit({
			...state,
			banner: "Acknowledge the emergency lock before authorizing a session."
		});
		return;
	}
	const now = Date.now();
	const session = {
		id: `paper-${now.toString(36)}`,
		authorizedAt: now,
		expiresAt: now + SESSION_MS,
		revokedAt: null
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
			detail: "Owner authorized a 12-hour paper session. No key was created."
		})
	});
}
function revokePaperSession() {
	const now = Date.now();
	if (!state.session) {
		commit({
			...state,
			banner: "No paper session to revoke."
		});
		return;
	}
	const phase = state.phase === "EMERGENCY" ? "EMERGENCY" : state.book.positions.length ? "PAUSED" : "DISARMED";
	commit({
		...state,
		session: {
			...state.session,
			revokedAt: now
		},
		phase,
		banner: "Paper session revoked. New entries are off. Open paper stops still run on a fresh mark.",
		book: append(state.book, {
			ts: now,
			kind: "SYSTEM",
			market: "BOOK",
			title: "Paper session revoked",
			detail: "Owner revoked the session. Automation cannot open a new paper position."
		})
	});
}
function armPaper() {
	const lock = protectionLock(state.book, state.settings, marksFrom(state.feeds));
	if (state.phase === "EMERGENCY") {
		commit({
			...state,
			banner: "Acknowledge the emergency lock before arming."
		});
		return;
	}
	if (!sessionActive(state.session)) {
		commit({
			...state,
			banner: "Authorize a paper session first. The scanner will not start without it."
		});
		return;
	}
	if (lock) {
		commit({
			...state,
			banner: `${lock}. Scanning stays off.`
		});
		return;
	}
	const phase = state.book.positions.length ? "MONITORING" : "SCANNING";
	commit({
		...state,
		phase,
		banner: "Paper scan is on for this screen only. No Solana transaction will be sent.",
		book: append(state.book, {
			ts: Date.now(),
			kind: "SYSTEM",
			market: "BOOK",
			title: "Paper scan armed",
			detail: "Session scanner started under the Balanced ceiling. Live execution remains locked."
		})
	});
}
function pausePaper() {
	if (state.phase === "EMERGENCY") return;
	commit({
		...state,
		phase: "PAUSED",
		banner: "Paused. Open paper positions still honor stops while the feed is fresh."
	});
}
function stopAll() {
	const now = Date.now();
	const book = flattenAll(state.book, state.feeds, now, "Stop all");
	commit({
		...state,
		book: append(book, {
			ts: now,
			kind: "SYSTEM",
			market: "BOOK",
			title: "Scanner disarmed",
			detail: "Stop all. Live execution was already locked."
		}),
		phase: "DISARMED",
		banner: "Scanner disarmed. Paper positions that had a fresh mark were closed."
	});
}
function closeOne(market) {
	const book = closeMarket(state.book, state.feeds, market, Date.now(), "Manual close");
	const phase = state.phase === "EMERGENCY" ? "EMERGENCY" : book.positions.length ? state.phase : state.phase === "MONITORING" ? "SCANNING" : state.phase;
	commit({
		...state,
		book,
		phase
	});
}
function requestManual(side) {
	if (!sessionActive(state.session)) {
		commit({
			...state,
			banner: "Authorize a paper session before a manual paper order. It still will not sign Solana."
		});
		return;
	}
	const feed = state.feeds.find((item) => item.market === state.selected);
	if (!feed) {
		commit({
			...state,
			banner: "No feed for that market yet."
		});
		return;
	}
	const result = manualEntry({
		book: state.book,
		phase: state.phase,
		settings: state.settings,
		feed,
		feeds: state.feeds,
		now: Date.now(),
		side
	});
	commit({
		...state,
		book: result.book,
		phase: result.phase,
		decisions: previewDecisions(state.feeds, result.book, state.settings, Date.now()),
		banner: result.decision.action === "OPEN" ? "Manual paper order accepted." : result.decision.reasons[0] ?? "Manual order refused."
	});
}
function selectMarket(market) {
	commit({
		...state,
		selected: market
	});
}
function patchSettings(patch) {
	commit({
		...state,
		settings: clampSettings({
			...state.settings,
			...patch
		})
	});
}
function acknowledgeEmergency() {
	if (state.phase !== "EMERGENCY") return;
	commit({
		...state,
		phase: "DISARMED",
		banner: "Emergency acknowledged. Scanning stays off. Reset the peak if you intend to arm again."
	});
}
function resetPeak() {
	const now = Date.now();
	const equity = equityOf(state.book, marksFrom(state.feeds));
	commit({
		...state,
		book: append({
			...state.book,
			peakEquity: equity,
			dayStartEquity: equity,
			dayKey: dayKey(now)
		}, {
			ts: now,
			kind: "RISK",
			market: "BOOK",
			title: "Operator reset the peak",
			detail: "Peak and day baseline set to current paper equity. This is not a strategy action and does not arm scanning."
		}),
		banner: "Peak reset to current paper equity. Scanning is still off."
	});
}
function resetBook() {
	const now = Date.now();
	commit({
		...state,
		book: append(emptyBook(now), {
			ts: now,
			kind: "SYSTEM",
			market: "BOOK",
			title: "Paper book reset",
			detail: `New ${moneySafe()} paper book. Prior paper results were discarded on this device.`
		}),
		phase: "DISARMED",
		backtest: null,
		banner: "Fresh paper book. Nothing is armed."
	});
}
function moneySafe() {
	return "$10,000";
}
function append(book, event) {
	return {
		...book,
		journal: [...book.journal, {
			...event,
			id: `j${event.ts.toString(36)}-${book.journal.length}`
		}].slice(-300)
	};
}
function runLab() {
	const feed = state.feeds.find((item) => item.market === state.selected);
	if (!feed || feed.candles.length < 90) {
		commit({
			...state,
			banner: "Need a full candle window before the in-sample walk."
		});
		return;
	}
	const backtest = runBacktest(feed, state.settings);
	commit({
		...state,
		backtest,
		banner: null
	});
}
function runDeskProbes() {
	const results = runProbes();
	const passed = results.filter((probe) => probe.pass).length;
	commit({
		...state,
		probes: {
			at: Date.now(),
			passed,
			total: results.length
		},
		banner: passed === results.length ? "Paper probes passed. That is not mainnet verification." : "A paper probe failed. See the release list — nothing is verified.",
		book: append(state.book, {
			ts: Date.now(),
			kind: "SYSTEM",
			market: "BOOK",
			title: "Paper probes",
			detail: results.map((probe) => `${probe.pass ? "pass" : "fail"}: ${probe.name} (${probe.detail})`).join(" | ")
		})
	});
	return results;
}
async function askInterpreter() {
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
		"Do not recommend bypassing the risk engine."
	].join("\n");
	try {
		const result = await interpretDesk({ data: { snapshot } });
		if (!result.ok) {
			commit({
				...state,
				banner: result.error
			});
			return;
		}
		commit({
			...state,
			brief: result.text,
			banner: null
		});
	} catch {
		commit({
			...state,
			banner: "AI read needs an account session, and it still cannot place a trade."
		});
	}
}
async function recordLiveRefusal() {
	if (!cloudOn) {
		commit({
			...state,
			banner: "Live execution is blocked. Sign in if you want that refusal written to the account audit."
		});
		return;
	}
	try {
		const result = await refuseLiveTrade({ data: {
			environment: "MAINNET",
			idempotencyKey: `block-${Date.now().toString(36)}`
		} });
		commit({
			...state,
			banner: "Live order refused. No transaction was built or signed.",
			cloudNote: result.reasons[0] ?? "Blocked."
		});
	} catch {
		commit({
			...state,
			banner: "The audit write failed. Live execution is still blocked."
		});
	}
}
function acceptanceSummary() {
	return {
		verified: ACCEPTANCE.filter((item) => item.status === "VERIFIED").length,
		implemented: ACCEPTANCE.filter((item) => item.status === "IMPLEMENTED").length,
		total: ACCEPTANCE.length
	};
}
function setOwner(owner) {
	commit({
		...state,
		owner
	}, false);
}
var NAV = [
	{
		id: "home",
		label: "Home",
		icon: Radio
	},
	{
		id: "trade",
		label: "Trade",
		icon: ChartLine
	},
	{
		id: "auto",
		label: "Auto",
		icon: Play
	},
	{
		id: "signals",
		label: "Signal",
		icon: Activity
	}
];
var MORE = [
	{
		id: "positions",
		label: "Positions",
		icon: Shield,
		note: "Open paper risk"
	},
	{
		id: "performance",
		label: "Performance",
		icon: ChartLine,
		note: "Realized paper results"
	},
	{
		id: "plane",
		label: "Control plane",
		icon: Layers,
		note: "What this build actually runs"
	},
	{
		id: "wallet",
		label: "Wallet",
		icon: Wallet,
		note: "Paper session and locked signer"
	},
	{
		id: "lab",
		label: "Strategy lab",
		icon: FlaskConical,
		note: "In-sample walk only"
	},
	{
		id: "risk",
		label: "Risk controls",
		icon: Gauge,
		note: "Hard ceilings"
	},
	{
		id: "activity",
		label: "Activity",
		icon: ScrollText,
		note: "Decision journal"
	},
	{
		id: "settings",
		label: "Settings",
		icon: Settings,
		note: "Book and account"
	},
	{
		id: "release",
		label: "Release",
		icon: Lock,
		note: "What is actually proven"
	}
];
var PHASE = {
	DISARMED: "Disarmed",
	SCANNING: "Scanning",
	PAUSED: "Paused",
	MONITORING: "Monitoring",
	EMERGENCY: "Emergency"
};
function Desk() {
	const desk = useDesk();
	const { user, isPending } = useCurrentUserState();
	const [section, setSection] = (0, import_react.useState)("home");
	const [more, setMore] = (0, import_react.useState)(false);
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [probes, setProbes] = (0, import_react.useState)([]);
	const [walletNote, setWalletNote] = (0, import_react.useState)(null);
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setMounted(true);
		hydrate();
		refreshFeeds();
		const id = setInterval(() => void refreshFeeds(), 3e4);
		return () => clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		setCloudEnabled(Boolean(user));
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (desk.phase !== "SCANNING" && desk.phase !== "MONITORING" && desk.phase !== "PAUSED") return;
		runArmedTick();
		const id = setInterval(runArmedTick, 12e3);
		return () => clearInterval(id);
	}, [desk.phase]);
	const marks = marksFrom(desk.feeds);
	const equity = equityOf(desk.book, marks);
	const day = equity - desk.book.dayStartEquity;
	const drawdown = desk.book.peakEquity > 0 ? (desk.book.peakEquity - equity) / desk.book.peakEquity * 100 : 0;
	const openPnl = desk.book.positions.reduce((sum, position) => {
		const mark = marks[position.market];
		return mark ? sum + pricePnl(position, mark) - position.fundingUsd : sum;
	}, 0);
	const counts = acceptanceSummary();
	const feed = desk.feeds.find((item) => item.market === desk.selected) ?? desk.feeds[0];
	const decision = desk.decisions.find((item) => item.market === desk.selected) ?? desk.decisions[0];
	function go(next) {
		setSection(next);
		setMore(false);
		setConfirm(null);
	}
	async function connectWallet() {
		const provider = window.solana;
		if (!provider?.isPhantom) {
			setWalletNote("No Phantom provider in this browser. Live signing stays disabled.");
			return;
		}
		try {
			setOwner((await provider.connect()).publicKey.toString());
			setWalletNote("Owner wallet connected for display only. This desk will not ask it to sign a perp order.");
		} catch {
			setWalletNote("Wallet connection was dismissed.");
		}
	}
	async function disconnectWallet() {
		const provider = window.solana;
		try {
			await provider?.disconnect?.();
		} catch {}
		setOwner(null);
		setWalletNote("Owner wallet disconnected. No key material was stored.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-void text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-line bg-panel px-3 py-4 md:flex",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 flex items-center gap-3 px-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "GODS Jupiter"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Perps · paper"
					})] })]
				}), [...NAV, ...MORE].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => go(item.id),
					className: `mb-1 flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-sm ${section === item.id ? "bg-panel-2 text-ink" : "text-mute"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4" }), item.label]
				}, item.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:pl-56",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "sticky top-0 z-20 border-b border-line bg-void px-4 py-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex w-full max-w-3xl items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-9 md:hidden" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "text-base font-semibold",
										children: "GODS Jupiter"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { children: "Paper" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { children: "Balanced" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
										tone: "ember",
										children: "Mainnet locked"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [
									PHASE[desk.phase],
									" · ",
									sessionLabel(desk.session),
									" · ",
									counts.verified,
									"/",
									counts.total,
									" verified"
								]
							})]
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 pb-28 md:pb-10",
					children: [
						desk.banner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-card border border-line bg-panel-2 px-4 py-3 text-sm text-ink",
							children: desk.banner
						}) : null,
						section === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Paper equity" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `mt-1 font-mono text-3xl font-semibold tabular-nums ${tone(equity - 1e4)}`,
									children: money(equity)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-mute",
									children: "Simulated book. Not a wallet balance and not JLP collateral."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-3 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
											label: "Day",
											value: signedPct(day / Math.max(desk.book.dayStartEquity, 1) * 100),
											className: tone(day)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
											label: "Open",
											value: money(openPnl),
											className: tone(openPnl)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
											label: "Drawdown",
											value: signedPct(-drawdown),
											className: drawdown > 0 ? "text-ember" : "text-mute"
										})
									]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-2",
								children: [
									"SOL",
									"BTC",
									"ETH"
								].map((market) => {
									const row = desk.feeds.find((item) => item.market === market);
									const call = desk.decisions.find((item) => item.market === market);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											selectMarket(market);
											go("trade");
										},
										className: "grid min-h-11 grid-cols-[3.5rem_1fr_auto] items-center gap-3 rounded-card border border-line bg-panel px-4 py-3 text-left",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: market
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-sm tabular-nums",
												children: row?.mark ? px(row.mark) : "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `font-mono text-sm tabular-nums ${tone(call?.score ?? 0)}`,
												children: call ? call.score : desk.feedState === "LOADING" ? "…" : "—"
											})
										]
									}, market);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Latest read" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm",
									children: decision ? decision.reasons[0] : "Waiting for the public candle feed."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-2",
									children: [desk.phase === "SCANNING" || desk.phase === "MONITORING" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: ghost,
										onClick: pausePaper,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "mr-2 inline size-4" }), "Pause"]
									}) : sessionActive(desk.session) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: primary,
										onClick: armPaper,
										disabled: desk.phase === "EMERGENCY",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "mr-2 inline size-4" }), "Start paper"]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: primary,
										onClick: authorizePaperSession,
										disabled: desk.phase === "EMERGENCY",
										children: "Authorize session"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: danger,
										onClick: () => setConfirm("stop"),
										children: "Stop all"
									})]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => go("release"),
								className: "text-left text-sm text-mute",
								children: [
									"Release evidence ",
									counts.verified,
									"/",
									counts.total,
									" verified · ",
									counts.implemented,
									" implemented in paper only."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "V1.0 decisions" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-3 space-y-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Delegated signer · policy only, no key on this device" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
											"Balanced · ",
											BALANCED.riskPerTradePct,
											"% risk, ",
											BALANCED.maxDailyLossPct,
											"% day, ",
											BALANCED.maxDrawdownPct,
											"% drawdown, ",
											BALANCED.maxLeverage,
											"×"
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Mainnet · built as a locked environment, not a live path" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-mute",
									children: BALANCED.note
								})
							] })
						] }) : null,
						section === "trade" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									"SOL",
									"BTC",
									"ETH"
								].map((market) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => selectMarket(market),
									className: `min-h-11 rounded-card border text-sm font-semibold ${desk.selected === market ? "border-signal bg-panel text-signal" : "border-line bg-panel text-mute"}`,
									children: market
								}, market))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: feed?.source ?? "Feed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 font-mono text-3xl font-semibold tabular-nums",
									children: feed?.mark ? px(feed.mark) : "—"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `font-mono text-lg tabular-nums ${tone(decision?.score ?? 0)}`,
									children: decision ? decision.score : "—"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 h-40 min-w-0",
								children: mounted && feed && feed.candles.length > 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
									width: "100%",
									height: "100%",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
										data: feed.candles.slice(-80).map((candle) => ({ c: candle.c })),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											hide: true,
											domain: ["dataMin", "dataMax"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											dataKey: "c",
											stroke: "var(--color-signal)",
											fill: "var(--color-signal)",
											fillOpacity: .14,
											strokeWidth: 2,
											dot: false,
											isAnimationActive: false
										})]
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: feed?.error ?? "Waiting for the 15-minute feed."
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Eyebrow, { children: [
									decision?.action ?? "NO TRADE",
									" ",
									decision?.side ?? ""
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-1 text-sm text-mute",
									children: (decision?.reasons ?? ["No decision yet."]).slice(0, 4).map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: reason }, reason))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: primary,
										onClick: () => requestManual("LONG"),
										children: "Paper long"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: danger,
										onClick: () => requestManual("SHORT"),
										children: "Paper short"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-mute",
									children: "Manual requests still die if the risk engine refuses. Neither button signs a Solana transaction."
								})
							] })
						] }) : null,
						section === "auto" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "State" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "mt-3 space-y-2",
								children: [
									"DISARMED",
									"SCANNING",
									"MONITORING",
									"PAUSED",
									"EMERGENCY"
								].map((phase) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: `flex min-h-11 items-center gap-3 text-sm ${desk.phase === phase ? "text-signal" : "text-mute"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `size-2 rounded-full ${desk.phase === phase ? "bg-signal" : "bg-line"}` }), PHASE[phase]]
								}, phase))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Controls, {
								confirm,
								setConfirm,
								phase: desk.phase,
								sessionOn: sessionActive(desk.session)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "This scan" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-2 space-y-2 text-sm",
									children: [desk.decisions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "text-mute",
										children: "No scan yet."
									}) : null, desk.decisions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											item.market,
											" · ",
											item.action
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `font-mono tabular-nums ${tone(item.score)}`,
											children: item.score
										})]
									}, item.market))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-mute",
									children: ASSUMPTIONS.session
								}),
								desk.book.intents?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-mute",
									children: [
										"Last intent ",
										desk.book.intents[desk.book.intents.length - 1].status,
										" · ",
										desk.book.intents[desk.book.intents.length - 1].market,
										" · no signature"
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mute",
									children: "No paper intent yet. A signal is not an order."
								})
							] })
						] }) : null,
						section === "signals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(decision?.analysis ? [decision.analysis] : []).map((analysis) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Weighted score · research weights, not a proven edge" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Trend 25",
										value: analysis.scores.trend
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Momentum 20",
										value: analysis.scores.momentum
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Volume 15",
										value: analysis.scores.volume
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Structure 15",
										value: analysis.scores.structure
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Volatility 10",
										value: analysis.scores.volatility
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Liquidity 10",
										value: analysis.scores.liquidity
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
										label: "Funding 5",
										value: analysis.scores.funding
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 font-mono text-sm tabular-nums",
								children: [
									"RSI ",
									analysis.rsi.toFixed(1),
									" · ATR ",
									(analysis.atrPct * 100).toFixed(2),
									"% · ",
									analysis.regime
								]
							})
						] }, "score")), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Votes" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-mute",
								children: decision?.analysis ? `Trend ${decision.analysis.votes.trend} · Momentum ${decision.analysis.votes.momentum} · Breakout ${decision.analysis.votes.breakout} · Mean reversion ${decision.analysis.votes.meanReversion} · Vol ${decision.analysis.votes.volatility}` : "Votes appear after the first feed."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${ghost} mt-4 w-full`,
								onClick: () => void askInterpreter(),
								children: "Ask for a read"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm",
								children: desk.brief ?? "The model can comment. It cannot size, sign, or bypass a refusal."
							})
						] })] }) : null,
						section === "positions" ? desk.book.positions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Flat" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-mute",
							children: "No paper position. A fresh signal still has to clear score, votes, cooldown, and the risk caps."
						})] }) : desk.book.positions.map((position) => {
							const mark = marks[position.market] ?? position.entry;
							const pnl = pricePnl(position, mark) - position.fundingUsd;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "text-lg font-semibold",
										children: [
											position.market,
											" ",
											position.side
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `font-mono tabular-nums ${tone(pnl)}`,
										children: money(pnl)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
									className: "mt-3 grid grid-cols-2 gap-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Entry",
											value: px(position.entry)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Mark",
											value: px(mark)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Size",
											value: money(position.sizeUsd)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Leverage",
											value: `${position.leverage.toFixed(1)}x`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Stop",
											value: px(position.stop)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Target",
											value: px(position.takeProfit)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Collateral",
											value: money(position.collateralUsd)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Funding",
											value: money(position.fundingUsd)
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${danger} mt-4 w-full`,
									onClick: () => closeOne(position.market),
									children: "Close paper position"
								})
							] }, position.id);
						}) : null,
						section === "performance" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Paper curve" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 h-40 min-w-0",
								children: mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
									width: "100%",
									height: "100%",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
										data: desk.book.curve,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
											hide: true,
											domain: ["dataMin", "dataMax"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
											dataKey: "eq",
											stroke: "var(--color-signal)",
											fill: "var(--color-signal)",
											fillOpacity: .12,
											strokeWidth: 2,
											dot: false,
											isAnimationActive: false
										})]
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: "Curve loads with the book."
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid grid-cols-2 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Realized",
										value: money(desk.book.realized)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Fees",
										value: money(desk.book.fees)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Funding",
										value: money(desk.book.fundingPaid)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Closes",
										value: String(desk.book.journal.filter((item) => item.kind === "CLOSE").length)
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-xs text-mute",
								children: "These numbers are paper fills on spot candles. They are not Jupiter results and they are not a promise."
							})
						] }) : null,
						section === "plane" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Environments" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-3 space-y-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paper" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { children: "Running here" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex items-center justify-between gap-3 text-mute",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Test" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
												tone: "ember",
												children: "Locked"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex items-center justify-between gap-3 text-mute",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mainnet" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
												tone: "ember",
												children: "Locked"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-mute",
									children: "Test stays locked because Jupiter compatibility is not established. Mainnet stays locked until the release gates pass and you explicitly authorize a pilot."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Authority" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm",
									children: "The strategy engine proposes. The risk engine accepts or refuses. Nothing in the model can submit a transaction."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "mt-3 grid grid-cols-2 gap-2 text-sm",
									children: PIPELINE.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "rounded-xl bg-panel-2 px-3 py-2",
										children: step
									}, step))
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Jupiter integration" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm",
									children: JUPITER_STATUS.evidence
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mute",
									children: JUPITER_STATUS.slots
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mute",
									children: JUPITER_STATUS.workerNote
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${danger} mt-4 w-full`,
									onClick: () => void recordLiveRefusal(),
									children: "Request a live order"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mute",
									children: "That request is refused and, if you are signed in, written to the account audit. It does not build a transaction."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2",
								children: SERVICES.map((service) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-card border border-line bg-panel px-4 py-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: service.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-mute",
											children: service.owns
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-mute",
											children: service.runtime
										})
									]
								}, service.name))
							})
						] }) : null,
						section === "wallet" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Owner wallet" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 break-all font-mono text-sm",
									children: desk.owner ?? "Not connected"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: primary,
										onClick: () => void connectWallet(),
										children: "Connect"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: ghost,
										onClick: () => void disconnectWallet(),
										children: "Disconnect"
									})]
								}),
								walletNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-mute",
									children: walletNote
								}) : null
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Paper session" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm",
									children: sessionLabel(desk.session)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mute",
									children: ASSUMPTIONS.session
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: primary,
										onClick: authorizePaperSession,
										disabled: desk.phase === "EMERGENCY",
										children: "Authorize"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: danger,
										onClick: revokePaperSession,
										disabled: !desk.session || desk.session.revokedAt != null,
										children: "Revoke"
									})]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Instruction policy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-2",
								children: PERMISSIONS.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start justify-between gap-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block",
										children: row.instruction.split("_").join(" ")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-mute",
										children: row.note
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
										tone: row.automation === "DENY" || row.automation === "OWNER" ? "ember" : "signal",
										children: row.automation
									})]
								}, row.instruction))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Automation signer" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm",
									children: "Not provisioned. A delegated signer would need program-scoped permissions, a spending ceiling, and a revoke path. This app does not generate or accept a seed phrase."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `${ghost} mt-4 w-full`,
									disabled: true,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "mr-2 inline size-4" }), "Arm mainnet"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-ember",
									children: "Locked until the release list is verified. Connected-wallet clicks are not enough for unattended trading."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: ASSUMPTIONS.slots
							}) })
						] }) : null,
						section === "lab" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Eyebrow, { children: ["In-sample walk · ", desk.selected] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-mute",
								children: "Same rules as the live paper desk, replayed over the loaded 15-minute window. One window is not out-of-sample proof."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${primary} mt-4 w-full`,
								onClick: runLab,
								children: "Run walk"
							}),
							desk.backtest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid grid-cols-2 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Trades",
										value: String(desk.backtest.trades)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Wins",
										value: String(desk.backtest.wins)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Net",
										value: money(desk.backtest.net)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Fees",
										value: money(desk.backtest.fees)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Funding",
										value: money(desk.backtest.funding)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Max DD",
										value: signedPct(-desk.backtest.maxDrawdownPct)
									})
								]
							}) : null,
							desk.backtest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-xs text-mute",
								children: desk.backtest.note
							}) : null
						] }) : null,
						section === "risk" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Balanced ceiling" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-mute",
									children: "These are maximums. A slider can only tighten them. The model cannot move them."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Risk / trade",
											value: `${desk.settings.riskPerTradePct}%`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Daily stop",
											value: `${desk.settings.maxDailyLossPct}%`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Drawdown",
											value: `${desk.settings.maxDrawdownPct}%`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Leverage",
											value: `${desk.settings.maxLeverage.toFixed(1)}×`
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-mute",
									children: "Size = equity × risk fraction ÷ stop distance, then cut for fees, collateral, and liquidation room."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Refused by policy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-2 space-y-1 text-sm text-mute",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No averaging down." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No martingale sizing." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No unlimited compounding." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No new trade in emergency, or after the session is revoked." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No entry on a stale feed." })
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Inside the ceiling" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Risk per trade %",
										min: HARD.riskPerTradePct.min,
										max: HARD.riskPerTradePct.max,
										step: .05,
										value: desk.settings.riskPerTradePct,
										onChange: (value) => patchSettings({ riskPerTradePct: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Entry score",
										min: HARD.entryThreshold.min,
										max: HARD.entryThreshold.max,
										step: 1,
										value: desk.settings.entryThreshold,
										onChange: (value) => patchSettings({ entryThreshold: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Max leverage",
										min: HARD.maxLeverage.min,
										max: HARD.maxLeverage.max,
										step: .1,
										value: desk.settings.maxLeverage,
										onChange: (value) => patchSettings({ maxLeverage: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Collateral %",
										min: HARD.maxCollateralPct.min,
										max: HARD.maxCollateralPct.max,
										step: 1,
										value: desk.settings.maxCollateralPct,
										onChange: (value) => patchSettings({ maxCollateralPct: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Daily loss %",
										min: HARD.maxDailyLossPct.min,
										max: HARD.maxDailyLossPct.max,
										step: .1,
										value: desk.settings.maxDailyLossPct,
										onChange: (value) => patchSettings({ maxDailyLossPct: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Drawdown %",
										min: HARD.maxDrawdownPct.min,
										max: HARD.maxDrawdownPct.max,
										step: .5,
										value: desk.settings.maxDrawdownPct,
										onChange: (value) => patchSettings({ maxDrawdownPct: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Max positions",
										min: HARD.maxPositions.min,
										max: HARD.maxPositions.max,
										step: 1,
										value: desk.settings.maxPositions,
										onChange: (value) => patchSettings({ maxPositions: value })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
										label: "Cooldown bars",
										min: HARD.cooldownBars.min,
										max: HARD.cooldownBars.max,
										step: 1,
										value: desk.settings.cooldownBars,
										onChange: (value) => patchSettings({ cooldownBars: value })
									})
								]
							})] })
						] }) : null,
						section === "activity" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Journal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 space-y-3",
							children: [desk.book.journal.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-mute",
								children: "No actions yet."
							}) : null, desk.book.journal.slice().reverse().slice(0, 40).map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: event.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-mute",
									children: [
										event.market,
										" · ",
										event.kind,
										event.pnlUsd != null ? ` · ${money(event.pnlUsd)}` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: event.detail
								})
							] }, event.id))]
						})] }) : null,
						section === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Account" }),
								isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-mute",
									children: "Checking account…"
								}) : null,
								!isPending && user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `${primary} w-full`,
										onClick: () => void saveCloud(),
										children: "Save paper book"
									})]
								}) : null,
								!isPending && !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									className: `${ghost} mt-3 inline-flex w-full items-center justify-center`,
									children: "Save this book to an account"
								}) : null,
								desk.cloudNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-mute",
									children: desk.cloudNote
								}) : null
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Data" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-mute",
									children: ASSUMPTIONS.prices
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-mute",
									children: [
										ASSUMPTIONS.funding,
										" ",
										feed?.fundingRate != null ? `Latest proxy ${bps(feed.fundingRate)}.` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-mute",
									children: ASSUMPTIONS.fees
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${ghost} mt-4 w-full`,
									onClick: () => void refreshFeeds(),
									children: "Refresh feed"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [confirm === "reset" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm, {
								copy: "Replace the paper book on this device with a fresh $10,000 book?",
								onYes: () => {
									resetBook();
									setConfirm(null);
								},
								onNo: () => setConfirm(null)
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${danger} w-full`,
								onClick: () => setConfirm("reset"),
								children: "Reset paper book"
							}), confirm === "peak" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm, {
								copy: "Reset the peak and the day baseline to current paper equity? Scanning stays off.",
								onYes: () => {
									resetPeak();
									setConfirm(null);
								},
								onNo: () => setConfirm(null)
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${ghost} mt-2 w-full`,
								onClick: () => setConfirm("peak"),
								children: "Reset peak baseline"
							})] })
						] }) : null,
						section === "release" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Production acceptance" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 font-mono text-3xl font-semibold tabular-nums",
									children: [counts.verified, "/18"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: "Verified means a check was reproduced against the real Jupiter path. None are."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${ghost} mt-4 w-full`,
									onClick: () => setProbes(runDeskProbes()),
									children: "Run paper probes"
								}),
								desk.probes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-sm text-mute",
									children: [
										"Last paper probes ",
										desk.probes.passed,
										"/",
										desk.probes.total,
										". Paper probes are not release verification."
									]
								}) : null
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Locked configuration" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-2 space-y-2 text-sm text-mute",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Environments: paper runs. Test and mainnet stay locked." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Wallet: owner connect is display-only. The paper session is not a signer." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Risk: Balanced ceiling. Nothing adaptive can loosen it." })
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Release gates" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-3",
								children: RELEASE_GATES.map((gate) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: gate.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
										tone: gate.state === "NOT_VERIFIED" ? "ember" : "signal",
										children: gate.state === "PAPER_ONLY" ? "Paper" : "Open"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-mute",
									children: gate.note
								})] }, gate.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2",
								children: ACCEPTANCE.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-card border border-line bg-panel px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: item.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
											tone: item.status === "BLOCKED" ? "ember" : "signal",
											children: item.status
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-mute",
										children: item.note
									})]
								}, item.id))
							}),
							probes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Probe detail" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 space-y-1 text-xs text-mute",
								children: probes.map((probe) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									probe.pass ? "Pass" : "Fail",
									" · ",
									probe.name
								] }, probe.name))
							})] }) : null
						] }) : null,
						confirm === "stop" && section !== "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm, {
							copy: "Disarm the scanner and close paper positions that still have a fresh mark?",
							onYes: () => {
								stopAll();
								setConfirm(null);
							},
							onNo: () => setConfirm(null)
						}) : null,
						desk.phase === "EMERGENCY" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: danger,
							onClick: acknowledgeEmergency,
							children: "Acknowledge emergency"
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "dock fixed inset-x-0 bottom-0 z-30 border-t border-line bg-void md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-5",
					children: [NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => go(item.id),
						className: `flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${section === item.id ? "text-signal" : "text-mute"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-5" }), item.label]
					}, item.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMore(true),
						className: "flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-mute",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-5" }), "More"]
					})]
				})
			}),
			more ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-40 overflow-y-auto bg-void px-4 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex w-full max-w-3xl items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Desk"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: ghost,
						onClick: () => setMore(false),
						children: "Close"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mt-4 grid w-full max-w-3xl gap-2",
					children: MORE.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => go(item.id),
						className: "flex min-h-14 items-center justify-between rounded-card border border-line bg-panel px-4 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: item.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-mute",
							children: item.note
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4 text-mute" })]
					}, item.id))
				})]
			}) : null
		]
	});
}
function Controls({ confirm, setConfirm, phase, sessionOn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 gap-2",
		children: [phase === "SCANNING" || phase === "MONITORING" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: ghost,
			onClick: pausePaper,
			children: "Pause"
		}) : sessionOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: primary,
			onClick: armPaper,
			disabled: phase === "EMERGENCY",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "mr-2 inline size-4" }), "Start"]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: primary,
			onClick: authorizePaperSession,
			disabled: phase === "EMERGENCY",
			children: "Authorize"
		}), confirm === "stop" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: danger,
			onClick: () => setConfirm("stop"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "mr-2 inline size-4" }), "Stop all"]
		})]
	});
}
function Confirm({ copy, onYes, onNo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-card border border-ember bg-panel p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm",
			children: copy
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 grid grid-cols-2 gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: danger,
				onClick: onYes,
				children: "Confirm"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: ghost,
				onClick: onNo,
				children: "Cancel"
			})]
		})]
	});
}
function sessionLabel(session) {
	if (!session) return "Session off";
	if (session.revokedAt != null) return "Session revoked";
	const left = session.expiresAt - Date.now();
	if (left <= 0) return "Session expired";
	return `Session ${Math.floor(left / 36e5)}h ${Math.floor(left % 36e5 / 6e4)}m`;
}
function Card({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "rounded-card border border-line bg-panel p-4",
		children
	});
}
function Eyebrow({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs uppercase tracking-wide text-mute",
		children
	});
}
function Pill({ children, tone = "signal" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rounded-full border px-2 py-0.5 text-xs ${tone === "ember" ? "border-ember text-ember" : "border-signal text-signal"}`,
		children
	});
}
function Stat({ label, value, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-panel-2 px-2 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-mute",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `font-mono text-sm tabular-nums ${className ?? "text-ink"}`,
			children: value
		})]
	});
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-xs text-mute",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: "font-mono text-sm tabular-nums",
		children: value
	})] });
}
function Meter({ label, value }) {
	const width = Math.min(50, Math.abs(value) * 50);
	const positive = value >= 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-[6.5rem_1fr_2.2rem] items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-mute",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "relative h-1.5 rounded-full bg-panel-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `absolute top-0 h-1.5 rounded-full ${positive ? "bg-signal" : "bg-ember"}`,
					style: {
						width: `${width}%`,
						left: positive ? "50%" : `${50 - width}%`
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-right font-mono text-xs tabular-nums",
				children: Math.round(value * 100)
			})
		]
	});
}
function Slider({ label, min, max, step, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "mb-1 flex items-center justify-between text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono tabular-nums text-signal",
				children: Number(value.toFixed(2))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "gods-range w-full",
			type: "range",
			min,
			max,
			step,
			value,
			onChange: (event) => onChange(Number(event.target.value))
		})]
	});
}
var primary = "min-h-11 rounded-card bg-signal px-4 text-sm font-semibold text-void disabled:opacity-40";
var ghost = "min-h-11 rounded-card border border-line bg-panel px-4 text-sm font-medium text-ink disabled:opacity-40";
var danger = "min-h-11 rounded-card border border-ember bg-void px-4 text-sm font-medium text-ember disabled:opacity-40";
var SplitComponent = Desk;
export { SplitComponent as component };
