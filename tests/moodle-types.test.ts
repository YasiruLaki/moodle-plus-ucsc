import { describe, expect, it } from 'vitest';
import { parseCourses, parseDeadlines } from '@/src/moodle/types';

export const course = {
  id: 100,
  fullname: 'Sample Course',
  shortname: 'SCS0000',
  viewurl: 'https://ugvle.ucsc.cmb.ac.lk/course/view.php?id=100',
  courseimage: 'data:image/svg+xml;base64,AAAA',
  progress: 40,
  isfavourite: false,
  hidden: false,
  startdate: 1_700_000_000,
  enddate: 1_800_000_000,
  summary: '<p>ignored</p>',
};

export const event = {
  id: 1,
  name: 'Assignment 1 is due',
  activityname: 'Assignment 1',
  modulename: 'assign',
  instance: 13,
  eventtype: 'due',
  timesort: 1_765_000_000,
  url: 'https://ugvle.ucsc.cmb.ac.lk/mod/assign/view.php?id=13',
  overdue: false,
  action: {
    name: 'Add submission',
    actionable: true,
    url: 'x',
    itemcount: 1,
    showitemcount: false,
  },
  course,
};

describe('parseDeadlines', () => {
  it('keeps the fields the dashboard uses', () => {
    expect(parseDeadlines({ events: [event] })).toEqual([
      {
        id: 1,
        name: 'Assignment 1 is due',
        activityname: 'Assignment 1',
        modulename: 'assign',
        instance: 13,
        eventtype: 'due',
        timesort: 1_765_000_000,
        url: event.url,
        overdue: false,
        actionName: 'Add submission',
        actionable: true,
        course: { id: 100, fullname: 'Sample Course', shortname: 'SCS0000' },
      },
    ]);
  });

  it('throws when Moodle changes a field type', () => {
    expect(() => parseDeadlines({ events: [{ ...event, timesort: '1765000000' }] })).toThrow(
      /event\.timesort/,
    );
  });

  it('throws on an unexpected shape', () => {
    expect(() => parseDeadlines({ items: [] })).toThrow();
  });
});

describe('parseCourses', () => {
  it('drops fields the extension does not use', () => {
    const [parsed] = parseCourses({ courses: [course], nextoffset: 1 });
    expect(parsed).not.toHaveProperty('summary');
    expect(parsed).toMatchObject({ id: 100, progress: 40, isfavourite: false });
  });

  it('accepts a course without progress', () => {
    const [parsed] = parseCourses({ courses: [{ ...course, progress: null }] });
    expect(parsed!.progress).toBeNull();
  });
});
