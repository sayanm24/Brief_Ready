const LIMIT = 10;
const WINDOW_MS = 60_000;

export const RATE_LIMIT_MESSAGE =
  "You've reached 10 reviews a minute. Please wait a moment and try again.";

const hits = new Map<string, number[]>();

export function allowRequest(ip: string, now: number = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

export function resetRateLimit(): void {
  hits.clear();
}
