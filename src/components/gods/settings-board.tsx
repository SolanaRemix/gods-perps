import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { UserButton } from "@/lib/auth/gates";
import type { AppUser } from "@/lib/auth/use-current-user";
import { HARD, type MarketId, type Settings } from "@/lib/gods/engine";
import type { HealthReport } from "@/lib/gods/health";
import { TIMEZONES, type DeskPrefs } from "@/lib/gods/prefs";

const primary = "min-h-11 rounded-card bg-signal px-4 text-sm font-semibold text-void disabled:opacity-40";
const ghost = "min-h-11 rounded-card border border-line bg-panel px-4 text-sm font-medium text-ink disabled:opacity-40";
const danger = "min-h-11 rounded-card border border-ember bg-void px-4 text-sm font-medium text-ember disabled:opacity-40";

export function SettingsBoard(props: {
  user: AppUser | null;
  pending: boolean;
  cloudNote: string | null;
  settings: Settings;
  prefs: DeskPrefs;
  market: MarketId;
  version: { commit: string | null; ref: string | null } | null;
  health: HealthReport | null;
  healthNote: string | null;
  confirm: "reset" | "peak" | "emergency" | null;
  onMarket: (market: MarketId) => void;
  onSettings: (patch: Partial<Settings>) => void;
  onPrefs: (patch: Partial<DeskPrefs>) => void;
  onSaveBook: () => void;
  onSavePrefs: () => void;
  onExport: () => void;
  onRefresh: () => void;
  onHealth: () => void;
  onConfirm: (next: "reset" | "peak" | "emergency" | null) => void;
  onReset: () => void;
  onPeak: () => void;
  onEmergency: () => void;
}) {
  return (
    <>
      <Card>
        <Eyebrow>Account</Eyebrow>
        {props.pending ? <p className="mt-2 text-sm text-mute">Checking account…</p> : null}
        {!props.pending && props.user ? (
          <div className="mt-3 space-y-3">
            <p className="text-sm">{props.user.displayName || "Signed in"}</p>
            <p className="break-all font-mono text-xs text-mute">{props.user.primaryEmail ?? props.user.id}</p>
            <UserButton />
            <p className="text-xs text-mute">Session and password controls stay on the existing account provider. This screen does not collect a password.</p>
            <button type="button" className={`${primary} w-full`} onClick={props.onSaveBook}>Save paper book</button>
            <button type="button" className={`${ghost} w-full`} onClick={props.onSavePrefs}>Save preferences to account</button>
          </div>
        ) : null}
        {!props.pending && !props.user ? (
          <Link to="/login" className={`${ghost} mt-3 inline-flex w-full items-center justify-center`}>
            Sign in to save this book
          </Link>
        ) : null}
        {props.cloudNote ? <p className="mt-3 text-sm text-mute">{props.cloudNote}</p> : null}
      </Card>

      <Card>
        <Eyebrow>Trading</Eyebrow>
        <label className="mt-3 block text-sm">
          <span className="text-mute">Market</span>
          <select
            className="mt-1 min-h-11 w-full rounded-card border border-line bg-panel-2 px-3"
            value={props.market}
            onChange={(event) => props.onMarket(event.target.value as MarketId)}
          >
            <option value="SOL">SOL</option>
            <option value="BTC">BTC</option>
            <option value="ETH">ETH</option>
          </select>
        </label>
        <label className="mt-3 flex min-h-11 items-center justify-between gap-3 text-sm">
          <span>Confirm before closing a paper position</span>
          <input
            type="checkbox"
            checked={props.prefs.confirmClose}
            onChange={(event) => props.onPrefs({ confirmClose: event.target.checked })}
          />
        </label>
        <p className="mt-2 text-xs text-mute">Paper only. Mainnet orders stay locked.</p>
      </Card>

      <Card>
        <Eyebrow>Risk ceilings</Eyebrow>
        <p className="mt-2 text-xs text-mute">Server and engine both clamp these. A control cannot loosen the Balanced ceiling.</p>
        <div className="mt-4 space-y-4">
          <Range label="Risk per trade %" min={HARD.riskPerTradePct.min} max={HARD.riskPerTradePct.max} step={0.05} value={props.settings.riskPerTradePct} onChange={(value) => props.onSettings({ riskPerTradePct: value })} />
          <Range label="Daily loss %" min={HARD.maxDailyLossPct.min} max={HARD.maxDailyLossPct.max} step={0.1} value={props.settings.maxDailyLossPct} onChange={(value) => props.onSettings({ maxDailyLossPct: value })} />
          <Range label="Drawdown %" min={HARD.maxDrawdownPct.min} max={HARD.maxDrawdownPct.max} step={0.5} value={props.settings.maxDrawdownPct} onChange={(value) => props.onSettings({ maxDrawdownPct: value })} />
          <Range label="Max leverage" min={HARD.maxLeverage.min} max={HARD.maxLeverage.max} step={0.1} value={props.settings.maxLeverage} onChange={(value) => props.onSettings({ maxLeverage: value })} />
          <Range label="Max positions" min={HARD.maxPositions.min} max={HARD.maxPositions.max} step={1} value={props.settings.maxPositions} onChange={(value) => props.onSettings({ maxPositions: value })} />
          <Range label="Cooldown bars" min={HARD.cooldownBars.min} max={HARD.cooldownBars.max} step={1} value={props.settings.cooldownBars} onChange={(value) => props.onSettings({ cooldownBars: value })} />
        </div>
      </Card>

      <Card>
        <Eyebrow>Notifications</Eyebrow>
        <p className="mt-2 text-sm text-mute">In-app journal only. No email, push, or SMS provider is configured, so none of those switches are shown.</p>
      </Card>

      <Card>
        <Eyebrow>Interface</Eyebrow>
        <p className="mt-2 text-sm">Dark is the only shipped appearance. English is the only language.</p>
        <label className="mt-3 block text-sm">
          <span className="text-mute">Time zone for the journal</span>
          <select
            className="mt-1 min-h-11 w-full rounded-card border border-line bg-panel-2 px-3"
            value={props.prefs.timezone}
            onChange={(event) => props.onPrefs({ timezone: event.target.value as DeskPrefs["timezone"] })}
          >
            {TIMEZONES.map((zone) => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
        </label>
      </Card>

      <Card>
        <Eyebrow>Data</Eyebrow>
        <p className="mt-2 text-xs text-mute">Export is the paper book on this device. It does not include passwords, keys, or a live position.</p>
        <button type="button" className={`${ghost} mt-4 w-full`} onClick={props.onExport}>Export paper book</button>
        <button type="button" className={`${ghost} mt-2 w-full`} onClick={props.onRefresh}>Refresh market feed</button>
      </Card>

      <Card>
        <Eyebrow>System</Eyebrow>
        <p className="mt-2 font-mono text-xs">{props.version?.commit ?? "Commit not injected in this process"}</p>
        <p className="text-xs text-mute">{props.version?.ref ?? "No git ref"}</p>
        <button type="button" className={`${ghost} mt-4 w-full`} onClick={props.onHealth}>Run health check</button>
        {props.healthNote ? <p className="mt-3 text-sm text-mute">{props.healthNote}</p> : null}
        {props.health ? (
          <ul className="mt-3 space-y-1 text-sm">
            <li>Database {props.health.database}</li>
            <li>Jupiter read {props.health.jupiterRead ?? "no response"}</li>
            <li>Worker {props.health.worker}</li>
            <li>Mainnet {props.health.mainnet}</li>
            <li>Signer {props.health.signer}</li>
          </ul>
        ) : null}
        <p className="mt-2 text-xs text-mute">{props.health?.workerDetail}</p>
      </Card>

      <Card>
        {props.confirm === "emergency" ? (
          <Confirm
            copy="Block new paper entries and flatten paper positions that still have a fresh mark? This cannot close a live Jupiter position."
            onYes={props.onEmergency}
            onNo={() => props.onConfirm(null)}
          />
        ) : (
          <button type="button" className={`${danger} w-full`} onClick={() => props.onConfirm("emergency")}>Emergency stop</button>
        )}
        {props.confirm === "reset" ? (
          <Confirm copy="Replace the paper book on this device with a fresh $10,000 book?" onYes={props.onReset} onNo={() => props.onConfirm(null)} />
        ) : (
          <button type="button" className={`${danger} mt-2 w-full`} onClick={() => props.onConfirm("reset")}>Reset paper book</button>
        )}
        {props.confirm === "peak" ? (
          <Confirm copy="Reset the peak and the day baseline to current paper equity? Scanning stays off." onYes={props.onPeak} onNo={() => props.onConfirm(null)} />
        ) : (
          <button type="button" className={`${ghost} mt-2 w-full`} onClick={() => props.onConfirm("peak")}>Reset peak baseline</button>
        )}
      </Card>
    </>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <section className="rounded-card border border-line bg-panel px-4 py-4">{children}</section>;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium uppercase tracking-wide text-mute">{children}</p>;
}

function Range(props: { label: string; min: number; max: number; step: number; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex items-center justify-between">
        <span>{props.label}</span>
        <span className="font-mono text-signal">{Number(props.value.toFixed(2))}</span>
      </span>
      <input
        className="mt-2 w-full"
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(event) => props.onChange(Number(event.target.value))}
      />
    </label>
  );
}

function Confirm({ copy, onYes, onNo }: { copy: string; onYes: () => void; onNo: () => void }) {
  return (
    <div>
      <p className="text-sm">{copy}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className={danger} onClick={onYes}>Confirm</button>
        <button type="button" className={ghost} onClick={onNo}>Cancel</button>
      </div>
    </div>
  );
}
