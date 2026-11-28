/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * State lives in the memory of the running server instance, so on serverless
 * hosting each instance keeps its own counters and they reset on cold starts.
 * That is enough to stop a script hammering the endpoint, which is the goal.
 */

interface Window {
  limit: number;
  ms: number;
}

const MAX_TRACKED_KEYS = 10_000;

export function createRateLimiter(windows: Window[]) {
  const longest = Math.max(...windows.map((w) => w.ms));
  const hits = new Map<string, number[]>();

  /** Records a hit for `key` and returns false if it exceeds any window. */
  return function allow(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < longest);

    const blocked = windows.some(
      (w) => recent.filter((t) => now - t < w.ms).length >= w.limit,
    );
    if (!blocked) recent.push(now);

    hits.delete(key);
    hits.set(key, recent);
    // Drop the least recently seen keys so memory stays bounded.
    while (hits.size > MAX_TRACKED_KEYS) {
      hits.delete(hits.keys().next().value as string);
    }
    return !blocked;
  };
}
