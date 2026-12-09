// Simple limit: at most MAX_CHECKS per visitor in WINDOW_MS.
// Kept in memory, so it is best-effort: each server instance counts on its own.
// A production version would store the counts in a shared database (e.g. Redis).

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_CHECKS = 5;

const hits = new Map<string, number[]>();

export function isRateLimited(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_CHECKS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear(); // never let memory grow without limit
  return false;
}
