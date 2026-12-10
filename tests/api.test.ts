import { describe, expect, it, vi } from 'vitest';
import { fetchDashboard } from '@/src/moodle/api';
import { createMoodleClient } from '@/src/moodle/client';
import { course, event } from './moodle-types.test';

describe('fetchDashboard', () => {
  it('gets deadlines and courses in one round trip', async () => {
    const fetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      const calls = JSON.parse(String(init?.body)) as { methodname: string }[];
      return Response.json(
        calls.map((c) => ({
          error: false,
          data: c.methodname.startsWith('core_calendar')
            ? { events: [event] }
            : { courses: [course] },
        })),
      );
    });
    const client = createMoodleClient({
      wwwroot: 'https://ugvle.ucsc.cmb.ac.lk',
      sesskey: 's',
      fetch,
    });
    const data = await fetchDashboard(client, 1_765_000_000_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(data.deadlines).toHaveLength(1);
    expect(data.courses).toHaveLength(1);
  });
});
