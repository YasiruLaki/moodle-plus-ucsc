import { describe, expect, it } from 'vitest';
import {
  DAY,
  HOUR,
  countdown,
  dueWithin,
  formatDue,
  urgencyOf,
} from '@/src/features/deadlines/urgency';

const now = Date.UTC(2026, 11, 10, 6, 0); // 10 Dec 2026, 11:30 AM in Colombo

describe('urgencyOf', () => {
  it.each([
    [-1, 'overdue'],
    [2 * HOUR, 'red'],
    [3 * HOUR, 'amber'],
    [23 * HOUR, 'amber'],
    [DAY, 'soon'],
    [6 * DAY, 'soon'],
    [7 * DAY, 'later'],
  ])('%d ms left is %s', (left, urgency) => {
    expect(urgencyOf(now + left, now)).toBe(urgency);
  });
});

describe('countdown', () => {
  it.each([
    [30 * 60_000, 'Due in 30 min'],
    [3 * HOUR, 'Due in 3 h'],
    [2 * DAY, 'Due in 2 d'],
    [-HOUR, 'Overdue by 1 h'],
    [10_000, 'Due in 1 min'],
  ])('%d ms left reads "%s"', (left, text) => {
    expect(countdown(now + left, now)).toBe(text);
  });
});

describe('formatDue', () => {
  it('shows Sri Lankan time', () => {
    expect(formatDue(Date.UTC(2026, 11, 12, 18, 29))).toBe('Sat 12 Dec, 11:59 pm');
  });
});

describe('dueWithin', () => {
  it('keeps upcoming items inside the window', () => {
    const items = [-1, 1, 47, 49].map((h) => ({ timesort: (now + h * HOUR) / 1000 }));
    expect(dueWithin(items, now, 48 * HOUR)).toHaveLength(2);
  });
});
