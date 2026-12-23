// Four-digit PINs are quick to guess, so repeated misses are blocked for a while.
// Kept in memory: one server runs the app, and a restart only clears the counts.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; resetAt: number }>();

export function isLoginBlocked(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  for (const [other, entry] of failures) {
    if (entry.resetAt <= now) failures.delete(other);
  }
  const entry = failures.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  entry.count += 1;
  failures.set(key, entry);
}

export function clearLoginFailures(key: string): void {
  failures.delete(key);
}
