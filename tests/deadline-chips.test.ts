import { describe, expect, it } from 'vitest';
import { cmidFromUrl } from '@/src/adapter/ugvle';
import { badgeFor } from '@/src/features/deadlines/badge';
import { annotateActivity, annotateCourse } from '@/src/features/deadlines/chips';
import { HOUR } from '@/src/features/deadlines/urgency';
import type { Deadline } from '@/src/moodle/types';
import { event } from './data';
import { loadFixture } from './fixtures';

const now = Date.UTC(2026, 11, 10, 6, 0);
const due = (cmid: number, hours: number, mod = 'assign'): Deadline => ({
  ...(event as unknown as Deadline),
  id: cmid * 10 + hours,
  modulename: mod,
  url: `https://ugvle.ucsc.cmb.ac.lk/mod/${mod}/view.php?id=${cmid}`,
  timesort: Math.floor((now + hours * HOUR) / 1000),
  overdue: hours < 0,
  course: { id: 100, fullname: 'Sample Course', shortname: 'SCS0000' },
});

describe('cmidFromUrl', () => {
  it('reads the id parameter', () => {
    expect(cmidFromUrl('https://ugvle.ucsc.cmb.ac.lk/mod/assign/view.php?id=13')).toBe(13);
    expect(cmidFromUrl('not a url')).toBeNull();
  });
});

describe('annotateCourse', () => {
  it('adds a chip beside each activity with a deadline', () => {
    const doc = loadFixture('course');
    expect(annotateCourse(doc, [due(13, 2), due(14, 30, 'quiz'), due(999, 1)], now)).toBe(2);
    const chips = [...doc.querySelectorAll('.vle-chip')];
    expect(chips.map((c) => [c.closest('li.activity')!.id, c.textContent, c.className])).toEqual([
      ['module-13', 'Due in 2 h', 'vle-chip vle-u-red'],
      ['module-14', 'Due in 1 d', 'vle-chip vle-u-soon'],
    ]);
  });

  it('keeps the earliest deadline per activity and does not duplicate on rerun', () => {
    const doc = loadFixture('course');
    annotateCourse(doc, [due(13, 50), due(13, 5)], now);
    annotateCourse(doc, [due(13, 50), due(13, 5)], now);
    expect([...doc.querySelectorAll('.vle-chip')].map((c) => c.textContent)).toEqual([
      'Due in 5 h',
    ]);
  });
});

describe('annotateActivity', () => {
  it('puts the chip beside the dates on the assignment page', () => {
    const doc = loadFixture('assign');
    expect(annotateActivity(doc, [due(13, -2)], now)).toBe(true);
    expect(doc.querySelector('[data-region="activity-dates"] .vle-chip')!.textContent).toBe(
      'Overdue by 2 h',
    );
  });

  it('does nothing for activities without a deadline', () => {
    expect(annotateActivity(loadFixture('assign'), [due(99, 2)], now)).toBe(false);
  });
});

describe('badgeFor', () => {
  it('counts items due in the next 48 h and colours by the nearest', () => {
    expect(badgeFor([due(1, 2), due(2, 40), due(3, 60), due(4, -1)], now)).toMatchObject({
      text: '2',
      color: '#c4271f',
    });
    expect(badgeFor([due(1, 10)], now).color).toBe('#b26a00');
  });

  it('is empty when nothing is due soon', () => {
    expect(badgeFor([due(1, 100)], now).text).toBe('');
  });
});
