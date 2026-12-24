export function money(n: number): string {
  if (!Number.isFinite(n)) return "$0.00";
  const sign = n < 0 ? "-" : "";
  const [whole, frac] = Math.abs(n).toFixed(2).split(".");
  return `${sign}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${frac}`;
}

export function px(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const digits = n >= 100 ? 2 : n >= 1 ? 3 : 4;
  const [whole, frac] = n.toFixed(digits).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${frac}`;
}

export function signedPct(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return "0.00%";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}%`;
}

export function tone(n: number): string {
  if (n > 0.0000001) return "text-signal";
  if (n < -0.0000001) return "text-ember";
  return "text-mute";
}

export function bps(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return "n/a";
  return `${(n * 10_000).toFixed(2)} bps`;
}
