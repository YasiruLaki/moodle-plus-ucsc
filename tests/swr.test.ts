import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { FRESH_FOR_MS, readCache, swr, writeCache } from '@/src/cache/swr';

describe('swr', () => {
  beforeEach(() => fakeBrowser.reset());

  it('fetches and caches on a cold start', async () => {
    const onData = vi.fn();
    await swr('k', async () => [1], { onData, now: () => 1000 });
    expect(onData).toHaveBeenCalledExactlyOnceWith([1], { fresh: true, savedAt: 1000 });
    expect(await readCache('k')).toEqual({ savedAt: 1000, value: [1] });
  });

  it('serves fresh cache without a network call', async () => {
    await writeCache('k', [1], 1000);
    const fetcher = vi.fn(async () => [2]);
    const onData = vi.fn();
    await swr('k', fetcher, { onData, now: () => 1000 + FRESH_FOR_MS - 1 });
    expect(fetcher).not.toHaveBeenCalled();
    expect(onData).toHaveBeenCalledExactlyOnceWith([1], { fresh: false, savedAt: 1000 });
  });

  it('renders stale cache first, then the update', async () => {
    await writeCache('k', [1], 0);
    const onData = vi.fn();
    await swr('k', async () => [2], { onData, now: () => FRESH_FOR_MS + 1 });
    expect(onData.mock.calls.map(([value]) => value)).toEqual([[1], [2]]);
  });

  it('does not re-render when nothing changed', async () => {
    await writeCache('k', [1], 0);
    const onData = vi.fn();
    await swr('k', async () => [1], { onData, now: () => FRESH_FOR_MS + 5 });
    expect(onData).toHaveBeenCalledTimes(1);
    expect((await readCache('k'))!.savedAt).toBe(FRESH_FOR_MS + 5);
  });

  it('keeps the cache and reports errors', async () => {
    await writeCache('k', [1], 0);
    const onError = vi.fn();
    await swr('k', () => Promise.reject(new Error('offline')), {
      onData: () => {},
      onError,
      now: () => FRESH_FOR_MS + 1,
    });
    expect(onError).toHaveBeenCalledOnce();
    expect((await readCache('k'))!.value).toEqual([1]);
  });
});
