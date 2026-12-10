import { describe, expect, it } from 'vitest';
import { DAY } from '@/src/features/deadlines/urgency';
import { mountDashboard, MOUNTED_CLASS } from '@/src/features/dashboard/mount';
import { isInProgress, visibleCourses, visibleDeadlines } from '@/src/features/dashboard/model';
import { sampleDashboard } from '@/src/features/dashboard/sample';
import { loadFixture } from './fixtures';

const now = Date.UTC(2026, 11, 10, 6, 0);
const data = sampleDashboard(now);

describe('visibleDeadlines', () => {
  it('limits to the range and sorts by due time', () => {
    const week = visibleDeadlines(data.deadlines, { query: '', range: 'week', now });
    expect(week.map((d) => d.activityname)).toEqual([
      'Lab sheet 4',
      'Assignment 2: Graph algorithms',
      'Weekly quiz 6',
      'Sprint 2 report',
      'Case study draft',
    ]);
  });

  it('searches every deadline by name or course code, ignoring the range', () => {
    const found = visibleDeadlines(data.deadlines, { query: 'scs2202', range: 'week', now });
    expect(found.map((d) => d.activityname)).toEqual(['Sprint 2 report', 'Project proposal']);
  });
});

describe('visibleCourses', () => {
  it('puts starred courses first', () => {
    const list = visibleCourses(data.courses, { query: '', filter: 'all', now });
    expect(list[0]!.isfavourite).toBe(true);
  });

  it('filters by search text', () => {
    expect(visibleCourses(data.courses, { query: 'network', filter: 'starred', now })).toHaveLength(
      1,
    );
  });

  it('treats ended courses as past', () => {
    const ended = { ...data.courses[0]!, enddate: Math.floor((now - DAY) / 1000) };
    expect(isInProgress(ended, now)).toBe(false);
  });
});

describe('mountDashboard', () => {
  it('renders into a shadow root above the dashboard blocks', () => {
    const doc = loadFixture('dashboard');
    document.documentElement.innerHTML = doc.documentElement.innerHTML;
    const update = mountDashboard(document)!;
    update({ state: { status: 'ready', data, savedAt: now, refreshing: false }, now });

    const host = document.getElementById('vle-dashboard')!;
    expect(host.parentElement!.id).toBe('block-region-content');
    expect(document.documentElement.classList.contains(MOUNTED_CLASS)).toBe(true);
    const text = host.shadowRoot!.textContent!;
    expect(text).toContain('Overdue by 5 h');
    expect(text).toContain('Due in 2 h');
    expect(text).toContain('Data Structures and Algorithms III');
  });

  it('does nothing when the block region is missing', () => {
    document.documentElement.innerHTML = '<body></body>';
    expect(mountDashboard(document)).toBeNull();
  });
});
