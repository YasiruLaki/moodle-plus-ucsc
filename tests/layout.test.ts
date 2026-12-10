import { describe, expect, it } from 'vitest';
import { courseStats, mountCourseStats } from '@/src/features/course/stats';
import { toSidebarCourses } from '@/src/features/courses/sidebar-courses';
import { sampleDashboard } from '@/src/features/dashboard/sample';
import { SIDEBAR_ID, buildSidebar, fillSidebarCourses } from '@/src/ui/sidebar';
import { loadFixture } from './fixtures';

const at = (path: string) => new URL(path, 'https://ugvle.ucsc.cmb.ac.lk');

describe('sidebar', () => {
  it('marks the current section and starts hidden until theme CSS shows it', () => {
    const doc = loadFixture('dashboard');
    const aside = buildSidebar(doc, at('/calendar/view.php?view=month'));
    expect(aside.parentElement).toBe(doc.documentElement);
    expect(aside.style.display).toBe('none');
    expect(aside.querySelector('[aria-current="page"]')!.textContent).toBe('Calendar');
  });

  it('lists starred courses first and marks the open course', () => {
    const doc = loadFixture('course');
    const url = at('/course/view.php?id=102');
    const aside = buildSidebar(doc, url);
    const courses = toSidebarCourses(sampleDashboard(Date.now()).courses);
    fillSidebarCourses(aside, courses, url);
    const items = [...aside.querySelectorAll('[data-courses] a')];
    expect(items[0]!.textContent).toBe('SCS2201');
    expect(aside.querySelector('[aria-current="page"]')!.textContent).toBe('SCS2203');
  });

  it('is rebuilt rather than duplicated', () => {
    const doc = loadFixture('dashboard');
    buildSidebar(doc, at('/my/'));
    buildSidebar(doc, at('/my/'));
    expect(doc.querySelectorAll(`#${SIDEBAR_ID}`)).toHaveLength(1);
  });

  it('escapes course names', () => {
    const doc = loadFixture('dashboard');
    const aside = buildSidebar(doc, at('/my/'));
    fillSidebarCourses(
      aside,
      [{ id: 1, shortname: '<img src=x onerror=alert(1)>', fullname: 'x', starred: false }],
      at('/my/'),
    );
    expect(aside.querySelector('img')).toBeNull();
  });
});

describe('course stats', () => {
  it('counts sections and activity types on the course page', () => {
    expect(courseStats(loadFixture('course'))).toEqual({
      sections: 1,
      activities: 4,
      assignments: 1,
      quizzes: 1,
      resources: 1,
    });
  });

  it('adds tiles to the header once', () => {
    const doc = loadFixture('course');
    mountCourseStats(doc);
    mountCourseStats(doc);
    expect(doc.querySelectorAll('#page-header .vle-course-stats')).toHaveLength(1);
  });
});
