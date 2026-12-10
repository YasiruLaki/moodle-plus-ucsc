import type { Course, Deadline } from '../../moodle/types';
import { DAY } from '../deadlines/urgency';

export type DeadlineRange = 'week' | 'month' | 'all';
export type CourseFilter = 'inprogress' | 'starred' | 'all';

const RANGE_MS: Record<DeadlineRange, number> = { week: 7 * DAY, month: 30 * DAY, all: Infinity };

const matches = (query: string, ...fields: string[]) =>
  fields.some((f) => f.toLowerCase().includes(query));

/** Deadlines to show: searched across everything, otherwise limited to the chosen range. */
export function visibleDeadlines(
  deadlines: Deadline[],
  { query, range, now }: { query: string; range: DeadlineRange; now: number },
): Deadline[] {
  const q = query.trim().toLowerCase();
  return deadlines
    .filter((d) =>
      q
        ? matches(q, d.activityname, d.name, d.course.fullname, d.course.shortname)
        : d.timesort * 1000 - now <= RANGE_MS[range],
    )
    .sort((a, b) => a.timesort - b.timesort);
}

export function isInProgress(course: Course, now: number): boolean {
  const started = course.startdate * 1000 <= now;
  const notEnded = course.enddate === 0 || course.enddate * 1000 > now;
  return started && notEnded;
}

/** Courses to show: starred first, hidden ones only under "All". */
export function visibleCourses(
  courses: Course[],
  { query, filter, now }: { query: string; filter: CourseFilter; now: number },
): Course[] {
  const q = query.trim().toLowerCase();
  return courses
    .filter((c) => {
      if (q) return matches(q, c.fullname, c.shortname);
      if (filter === 'starred') return c.isfavourite;
      if (filter === 'inprogress') return !c.hidden && isInProgress(c, now);
      return true;
    })
    .sort(
      (a, b) =>
        Number(b.isfavourite) - Number(a.isfavourite) || a.fullname.localeCompare(b.fullname),
    );
}
