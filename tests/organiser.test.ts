import { describe, expect, it, vi } from 'vitest';
import { visibleCourses } from '@/src/features/dashboard/model';
import { mountDashboard } from '@/src/features/dashboard/mount';
import { sampleDashboard } from '@/src/features/dashboard/sample';
import { setFavourite } from '@/src/features/organiser/favourites';
import { withPref } from '@/src/features/organiser/prefs';
import type { MoodleClient } from '@/src/moodle/client';
import { loadFixture } from './fixtures';

const now = Date.UTC(2026, 11, 10, 6, 0);
const data = sampleDashboard(now);

describe('withPref', () => {
  it('merges and drops empty prefs', () => {
    const hidden = withPref({}, 1, { hidden: true });
    expect(hidden).toEqual({ 1: { hidden: true } });
    expect(withPref(hidden, 1, { color: '#ff0000' })).toEqual({
      1: { hidden: true, color: '#ff0000' },
    });
    expect(withPref(hidden, 1, { hidden: false })).toEqual({});
  });
});

describe('hidden courses', () => {
  const prefs = { [data.courses[1]!.id]: { hidden: true } };

  it('are left out of every filter but Hidden', () => {
    for (const filter of ['inprogress', 'all'] as const) {
      expect(visibleCourses(data.courses, { query: '', filter, now, prefs })).toHaveLength(4);
    }
    expect(visibleCourses(data.courses, { query: '', filter: 'hidden', now, prefs })).toHaveLength(
      1,
    );
  });

  it('still turn up in search', () => {
    expect(
      visibleCourses(data.courses, { query: 'group project', filter: 'all', now, prefs }),
    ).toHaveLength(1);
  });
});

describe('setFavourite', () => {
  it('uses Moodle starred courses', async () => {
    const call = vi.fn(async () => ({ warnings: [] }));
    await setFavourite({ call } as unknown as MoodleClient, 7, true);
    expect(call).toHaveBeenCalledWith('core_course_set_favourite_courses', {
      courses: [{ id: 7, favourite: true }],
    });
  });
});

describe('course row actions', () => {
  it('star, colour and hide call the organiser', () => {
    document.documentElement.innerHTML = loadFixture('dashboard').documentElement.innerHTML;
    const onStar = vi.fn();
    const onPref = vi.fn();
    mountDashboard(document)!({
      state: { status: 'ready', data, savedAt: now, refreshing: false },
      now,
      prefs: {},
      organiser: { onStar, onPref },
    });
    const root = document.getElementById('vle-dashboard')!.shadowRoot!;
    const item = root.querySelector('.course-item')!;
    item.querySelector<HTMLButtonElement>('[aria-label^="Unstar"], [aria-label^="Star"]')!.click();
    expect(onStar).toHaveBeenCalledWith(expect.objectContaining({ shortname: 'SCS2201' }), false);
    item.querySelector<HTMLButtonElement>('[aria-label^="Hide"]')!.click();
    expect(onPref).toHaveBeenCalledWith(expect.objectContaining({ shortname: 'SCS2201' }), {
      hidden: true,
    });
    const colour = item.querySelector<HTMLInputElement>('input[type="color"]')!;
    colour.value = '#30a46c';
    colour.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onPref).toHaveBeenCalledWith(expect.anything(), { color: '#30a46c' });
  });
});
