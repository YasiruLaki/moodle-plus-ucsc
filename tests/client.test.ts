import { describe, expect, it, vi } from 'vitest';
import { MoodleError, createMoodleClient } from '@/src/moodle/client';

const wwwroot = 'https://ugvle.ucsc.cmb.ac.lk';

function mockFetch(respond: (body: { methodname: string }[]) => unknown, status = 200) {
  return vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { methodname: string }[];
    return new Response(JSON.stringify(respond(body)), { status });
  });
}

describe('createMoodleClient', () => {
  it('batches calls made in the same tick into one request', async () => {
    const fetch = mockFetch((calls) => calls.map((c) => ({ error: false, data: c.methodname })));
    const client = createMoodleClient({ wwwroot, sesskey: 'abc', fetch });
    const results = await Promise.all([client.call('a'), client.call('b'), client.call('c')]);
    expect(results).toEqual(['a', 'b', 'c']);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]![0]).toBe(
      `${wwwroot}/lib/ajax/service.php?sesskey=abc&info=a%2Cb%2Cc`,
    );
  });

  it('sends separate requests for calls in separate ticks', async () => {
    const fetch = mockFetch((calls) => calls.map(() => ({ error: false, data: 1 })));
    const client = createMoodleClient({ wwwroot, sesskey: 'abc', fetch });
    await client.call('a');
    await client.call('b');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('rejects the failing call and calls Moodle never ran', async () => {
    const fetch = mockFetch(() => [
      { error: false, data: 'ok' },
      { error: true, exception: { errorcode: 'servicenotavailable', message: 'Not available' } },
    ]);
    const client = createMoodleClient({ wwwroot, sesskey: 'abc', fetch });
    const [a, b, c] = await Promise.allSettled([
      client.call('a'),
      client.call('b'),
      client.call('c'),
    ]);
    expect(a).toEqual({ status: 'fulfilled', value: 'ok' });
    expect((b as PromiseRejectedResult).reason).toMatchObject({ errorcode: 'servicenotavailable' });
    expect((c as PromiseRejectedResult).reason).toMatchObject({ errorcode: 'notexecuted' });
  });

  it('flags an expired session', async () => {
    const fetch = mockFetch(() => ({
      error: true,
      exception: { errorcode: 'servicerequireslogin' },
    }));
    const client = createMoodleClient({ wwwroot, sesskey: 'abc', fetch });
    const error = await client.call('a').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(MoodleError);
    expect((error as MoodleError).sessionExpired).toBe(true);
  });

  it('rejects every call on an HTTP error', async () => {
    const fetch = mockFetch(() => ({}), 503);
    const client = createMoodleClient({ wwwroot, sesskey: 'abc', fetch });
    await expect(client.call('a')).rejects.toThrow('HTTP 503');
  });
});
