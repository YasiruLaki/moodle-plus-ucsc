import { storage } from '#imports';

/** Skip a network refresh when the cache is younger than this. */
export const FRESH_FOR_MS = 2 * 60 * 1000;

export interface CacheEntry<T> {
  savedAt: number;
  value: T;
}

const keyFor = (key: string) => `local:cache:${key}` as const;

export async function readCache<T>(key: string): Promise<CacheEntry<T> | null> {
  return storage.getItem<CacheEntry<T>>(keyFor(key));
}

export async function writeCache<T>(key: string, value: T, now = Date.now()): Promise<void> {
  await storage.setItem<CacheEntry<T>>(keyFor(key), { savedAt: now, value });
}

export interface SwrOptions<T> {
  /** Called with cached data first (fresh: false), then with network data when it differs. */
  onData: (value: T, meta: { fresh: boolean; savedAt: number }) => void;
  onError?: (error: unknown) => void;
  freshForMs?: number;
  now?: () => number;
}

/**
 * Stale-while-revalidate: render from the local cache immediately, fetch in the background,
 * and report again only if the data changed. Returns once the refresh settles.
 */
export async function swr<T>(key: string, fetcher: () => Promise<T>, options: SwrOptions<T>) {
  const { onData, onError, freshForMs = FRESH_FOR_MS, now = Date.now } = options;
  const cached = await readCache<T>(key);
  if (cached) {
    onData(cached.value, { fresh: false, savedAt: cached.savedAt });
    if (now() - cached.savedAt < freshForMs) return;
  }
  try {
    const value = await fetcher();
    const savedAt = now();
    await writeCache(key, value, savedAt);
    if (!cached || JSON.stringify(cached.value) !== JSON.stringify(value)) {
      onData(value, { fresh: true, savedAt });
    }
  } catch (error) {
    onError?.(error);
  }
}
