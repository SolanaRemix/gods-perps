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
