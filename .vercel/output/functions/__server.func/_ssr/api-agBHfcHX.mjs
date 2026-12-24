import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { a as resolveEnvironment, i as pricesDisagree, n as authMiddleware, r as liveExecutionDecision } from "./production-Dqi4eV-7.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-agBHfcHX.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var SPECS = [
	{
		market: "SOL",
		coinbase: "SOL-USD",
		kraken: "SOLUSD",
		okx: "SOL-USDT-SWAP"
	},
	{
		market: "BTC",
		coinbase: "BTC-USD",
		kraken: "XBTUSD",
		okx: "BTC-USDT-SWAP"
	},
	{
		market: "ETH",
		coinbase: "ETH-USD",
		kraken: "ETHUSD",
		okx: "ETH-USDT-SWAP"
	}
];
var cache = null;
async function getJson(url) {
	const res = await fetch(url, {
		signal: AbortSignal.timeout(8e3),
		headers: { accept: "application/json" }
	});
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	return res.json();
}
function fromCoinbase(raw) {
	if (!Array.isArray(raw)) return null;
	const candles = [];
	for (const row of raw) {
		if (!Array.isArray(row) || row.length < 6) continue;
		const time = Number(row[0]);
		const low = Number(row[1]);
		const high = Number(row[2]);
		const open = Number(row[3]);
		const close = Number(row[4]);
		const volume = Number(row[5]);
		if (![
			time,
			low,
			high,
			open,
			close
		].every(Number.isFinite)) continue;
		candles.push({
			t: time < 1e12 ? time * 1e3 : time,
			o: open,
			h: high,
			l: low,
			c: close,
			v: Number.isFinite(volume) ? volume : 0
		});
	}
	candles.sort((a, b) => a.t - b.t);
	return candles.length >= 60 ? candles.slice(-200) : null;
}
function fromKraken(raw) {
	if (!raw || typeof raw !== "object") return null;
	const result = raw.result;
	if (!result) return null;
	const rows = Object.values(result).find((value) => Array.isArray(value));
	if (!Array.isArray(rows)) return null;
	const candles = [];
	for (const row of rows) {
		if (!Array.isArray(row) || row.length < 7) continue;
		const time = Number(row[0]);
		const open = Number(row[1]);
		const high = Number(row[2]);
		const low = Number(row[3]);
		const close = Number(row[4]);
		const volume = Number(row[6]);
		if (![
			time,
			open,
			high,
			low,
			close
		].every(Number.isFinite)) continue;
		candles.push({
			t: time < 1e12 ? time * 1e3 : time,
			o: open,
			h: high,
			l: low,
			c: close,
			v: Number.isFinite(volume) ? volume : 0
		});
	}
	candles.sort((a, b) => a.t - b.t);
	return candles.length >= 60 ? candles.slice(-200) : null;
}
async function loadCandles(spec) {
	const [coinbase, kraken] = await Promise.all([getJson(`https://api.exchange.coinbase.com/products/${spec.coinbase}/candles?granularity=900`).then(fromCoinbase).catch(() => null), getJson(`https://api.kraken.com/0/public/OHLC?pair=${spec.kraken}&interval=15`).then(fromKraken).catch(() => null)]);
	if (coinbase && kraken) {
		const left = coinbase[coinbase.length - 1]?.c ?? 0;
		const right = kraken[kraken.length - 1]?.c ?? 0;
		if (pricesDisagree(left, right)) return {
			candles: coinbase,
			source: "Coinbase and Kraken",
			disagree: `Coinbase ${left} and Kraken ${right} differ by more than 1.5%. Entries stay closed.`
		};
		return {
			candles: coinbase,
			source: "Coinbase spot 15m, Kraken agrees",
			disagree: null
		};
	}
	if (coinbase) return {
		candles: coinbase,
		source: "Coinbase spot 15m",
		disagree: null
	};
	if (kraken) return {
		candles: kraken,
		source: "Kraken spot 15m",
		disagree: null
	};
	throw new Error("candle feed unavailable");
}
async function loadFunding(spec) {
	try {
		const raw = await getJson(`https://www.okx.com/api/v5/public/funding-rate?instId=${spec.okx}`);
		const rate = Number(raw.data?.[0]?.fundingRate);
		if (Number.isFinite(rate)) return {
			rate,
			source: "OKX USDT-perp funding proxy"
		};
	} catch {}
	return {
		rate: null,
		source: "funding proxy unavailable"
	};
}
async function loadOne(spec, now) {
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
			error: disagree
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
			error: error instanceof Error ? error.message : "feed failed"
		};
	}
}
var loadMarkets_createServerFn_handler = createServerRpc({
	id: "bb1b0dbe1b3e1ab91a0351aaa5e79ca0bdca9134aac230f56675f0f4cd1773b1",
	name: "loadMarkets",
	filename: "src/lib/gods/api.ts"
}, (opts) => loadMarkets.__executeServer(opts));
var loadMarkets = createServerFn({ method: "POST" }).handler(loadMarkets_createServerFn_handler, async () => {
	const now = Date.now();
	if (cache && now - cache.at < 2e4) return cache.data;
	const data = {
		markets: await Promise.all(SPECS.map((spec) => loadOne(spec, now))),
		fetchedAt: now,
		note: "Spot candles are a research feed. A second venue is compared when both answer. They are not Jupiter oracle prices."
	};
	cache = {
		at: now,
		data
	};
	return data;
});
var lastAi = /* @__PURE__ */ new Map();
var interpretDesk_createServerFn_handler = createServerRpc({
	id: "c78297182a2e2dae978dae09bc33c012fcb71dfaf70dd2f8866524f6af53e431",
	name: "interpretDesk",
	filename: "src/lib/gods/api.ts"
}, (opts) => interpretDesk.__executeServer(opts));
var interpretDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input || typeof input.snapshot !== "string" || input.snapshot.length < 20 || input.snapshot.length > 6e3) throw new Error("Snapshot rejected");
	return { snapshot: input.snapshot };
}).handler(interpretDesk_createServerFn_handler, async ({ data, context }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "AI read is unavailable in this environment."
	};
	const prev = lastAi.get(context.userId) ?? 0;
	if (Date.now() - prev < 2e4) return {
		ok: false,
		error: "Wait a few seconds before another read."
	};
	lastAi.set(context.userId, Date.now());
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			max_tokens: 280,
			temperature: .2,
			messages: [{
				role: "system",
				content: "You interpret a paper trading desk. You cannot place trades, size risk, or authorize signatures. The deterministic risk engine is the only permission layer. Under 120 words. No profit promises. Mention that prices are not the Jupiter oracle. If the score is inside the no-trade band, say no trade."
			}, {
				role: "user",
				content: data.snapshot
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: `AI read failed (${res.status}).`
	};
	const content = (await res.json()).choices?.[0]?.message?.content;
	const text = typeof content === "string" ? content : Array.isArray(content) ? content.map((part) => typeof part === "string" ? part : "").join("") : "";
	if (!text.trim()) return {
		ok: false,
		error: "AI read came back empty."
	};
	return {
		ok: true,
		text: text.trim()
	};
});
function asPayload(input) {
	if (!input || typeof input.book !== "string" || typeof input.settings !== "string" || typeof input.journal !== "string") throw new Error("Book payload rejected");
	if (input.book.length > 12e4 || input.settings.length > 8e3 || input.journal.length > 12e4) throw new Error("Book payload is too large");
	JSON.parse(input.book);
	JSON.parse(input.settings);
	JSON.parse(input.journal);
	return input;
}
var pushCloudBook_createServerFn_handler = createServerRpc({
	id: "d8c9960a16921c596c421818c854839afa263ba807d9cc10f2b984d3f9dbc99e",
	name: "pushCloudBook",
	filename: "src/lib/gods/api.ts"
}, (opts) => pushCloudBook.__executeServer(opts));
var pushCloudBook = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(asPayload).handler(pushCloudBook_createServerFn_handler, async ({ data, context }) => {
	const { getSql } = await import("./db-B5icbrSw.mjs").then((n) => n.t).then((n) => n.t);
	await (await getSql())`insert into gods_cloud (user_id, book, settings, journal, updated_at)
      values (${context.userId}, ${data.book}, ${data.settings}, ${data.journal}, now())
      on conflict (user_id) do update
      set book = excluded.book, settings = excluded.settings, journal = excluded.journal, updated_at = now()`;
	return { ok: true };
});
var pullCloudBook_createServerFn_handler = createServerRpc({
	id: "5e942045279ee45813bd0bc520951e6deab2833eeb500143b4ef123167646779",
	name: "pullCloudBook",
	filename: "src/lib/gods/api.ts"
}, (opts) => pullCloudBook.__executeServer(opts));
var pullCloudBook = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(pullCloudBook_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-B5icbrSw.mjs").then((n) => n.t).then((n) => n.t);
	const row = (await (await getSql())`select book, settings, journal, updated_at::text as updated_at
      from gods_cloud where user_id = ${context.userId}`)[0];
	if (!row) return {
		ok: true,
		empty: true
	};
	return {
		ok: true,
		empty: false,
		book: row.book,
		settings: row.settings,
		journal: row.journal,
		updatedAt: String(row.updated_at)
	};
});
var refuseLiveTrade_createServerFn_handler = createServerRpc({
	id: "bf0f13981207d28d92d2ce4ca67f342e49f19774d519105088a760a8205e0cde",
	name: "refuseLiveTrade",
	filename: "src/lib/gods/api.ts"
}, (opts) => refuseLiveTrade.__executeServer(opts));
var refuseLiveTrade = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const key = input?.idempotencyKey;
	if (typeof key !== "string" || key.length < 8 || key.length > 80) throw new Error("Idempotency key rejected");
	return {
		environment: typeof input.environment === "string" ? input.environment.slice(0, 32) : "MAINNET",
		idempotencyKey: key
	};
}).handler(refuseLiveTrade_createServerFn_handler, async ({ data, context }) => {
	const resolved = resolveEnvironment(data.environment);
	const decision = liveExecutionDecision({
		environment: data.environment,
		signerReady: false,
		ownerApproved: false
	});
	const { getSql } = await import("./db-B5icbrSw.mjs").then((n) => n.t).then((n) => n.t);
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
		ok: false,
		status: decision.status,
		environment: resolved.environment,
		ignored: resolved.refused,
		reasons: decision.reasons
	};
});
export { interpretDesk_createServerFn_handler, loadMarkets_createServerFn_handler, pullCloudBook_createServerFn_handler, pushCloudBook_createServerFn_handler, refuseLiveTrade_createServerFn_handler };
