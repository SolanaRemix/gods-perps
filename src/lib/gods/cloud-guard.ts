import { clampSettings, type Settings } from "./engine.ts";

const SECRET_KEY = /password|secret|token|privatekey|private_key|seed|mnemonic|apikey|api_key/i;

export function cloudWriteDisposition(existingUpdatedAt: string | null, expected: string | null): "insert" | "update" | "stale" {
  if (!existingUpdatedAt) return "insert";
  if (expected && expected === existingUpdatedAt) return "update";
  return "stale";
}

function scrub(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(scrub);
  if (!value || typeof value !== "object") return value;
  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (SECRET_KEY.test(key)) continue;
    out[key] = scrub(child);
  }
  return out;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function normalizeCloudPayload(input: { book: string; settings: string; journal: string; expectedUpdatedAt?: string | null }): {
  book: string;
  settings: string;
  journal: string;
  expectedUpdatedAt: string | null;
  storedSettings: Settings;
} {
  if (!input || typeof input.book !== "string" || typeof input.settings !== "string" || typeof input.journal !== "string") {
    throw new Error("Book payload rejected");
  }
  if (input.book.length > 120_000 || input.settings.length > 8_000 || input.journal.length > 120_000) {
    throw new Error("Book payload is too large");
  }
  const book = asRecord(scrub(JSON.parse(input.book)));
  const journalRaw = scrub(JSON.parse(input.journal));
  if (!book || typeof book.cash !== "number" || !Array.isArray(book.positions) || !Array.isArray(journalRaw)) {
    throw new Error("Book payload rejected");
  }
  if (Array.isArray(book.intents)) {
    book.intents = book.intents.map((item) => {
      const intent = asRecord(item);
      if (!intent) return item;
      return { ...intent, environment: "PAPER", signature: null, status: intent.status === "REJECTED" ? "REJECTED" : "SIMULATED" };
    });
  }
  const storedSettings = clampSettings(scrub(JSON.parse(input.settings)) as Partial<Settings>);
  const expected = typeof input.expectedUpdatedAt === "string" && input.expectedUpdatedAt.length > 0 && input.expectedUpdatedAt.length < 80
    ? input.expectedUpdatedAt
    : null;
  return {
    book: JSON.stringify(book),
    settings: JSON.stringify(storedSettings),
    journal: JSON.stringify(journalRaw),
    expectedUpdatedAt: expected,
    storedSettings,
  };
}
