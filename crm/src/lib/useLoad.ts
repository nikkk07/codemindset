import { useCallback, useEffect, useState } from 'react';

/** Loads data once per change of `deps` (no polling). `reload()` fetches again after a save. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fn()
      .then((d) => { if (alive) { setData(d); setError(null); } })
      .catch((e: unknown) => { if (alive) setError(errText(e)); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload, setData };
}

/** Unwraps a Supabase result, throwing its error so callers can catch one place. */
export function must<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

export function errText(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e);
  if (/JWT|session/i.test(m)) return 'Your session ended. Please sign in again.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'No connection. Check the internet and try again.';
  if (/duplicate key/i.test(m)) return 'That already exists.';
  if (/row-level security|permission denied|not allowed/i.test(m)) return 'You don’t have access to do that.';
  return m;
}
