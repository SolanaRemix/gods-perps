export const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
] as const;

export type DeskTimezone = (typeof TIMEZONES)[number];

export type DeskPrefs = {
  confirmClose: boolean;
  timezone: DeskTimezone;
};

export const DEFAULT_PREFS: DeskPrefs = {
  confirmClose: true,
  timezone: "America/New_York",
};

export function clampPrefs(input: unknown): DeskPrefs {
  const raw = input && typeof input === "object" ? (input as Partial<DeskPrefs>) : {};
  const timezone = TIMEZONES.includes(raw.timezone as DeskTimezone) ? (raw.timezone as DeskTimezone) : DEFAULT_PREFS.timezone;
  return {
    confirmClose: raw.confirmClose !== false,
    timezone,
  };
}

export function formatDeskTime(ts: number, timezone: DeskTimezone): string {
  if (!Number.isFinite(ts)) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString();
  }
}

export function zonedDayStart(ts: number, timeZone: DeskTimezone): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ts));
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(pick("year"), pick("month") - 1, pick("day"), pick("hour"), pick("minute"), pick("second"));
  const offset = asUtc - ts;
  return Date.UTC(pick("year"), pick("month") - 1, pick("day")) - offset;
}

/** Inclusive calendar start, `days` local midnights back through today. */
export function rangeStartInZone(now: number, days: number, timeZone: DeskTimezone): number {
  const count = Math.max(1, Math.round(days));
  let cursor = zonedDayStart(now, timeZone);
  for (let i = 1; i < count; i += 1) cursor = zonedDayStart(cursor - 20 * 60 * 60 * 1000, timeZone);
  return cursor;
}
