import type { Course } from '../../moodle/types';
import type { SidebarCourse } from '../../ui/sidebar';

/** Keeps the sidebar list to current courses (not hidden, not ended) plus starred ones. */
export function toSidebarCourses(courses: Course[], now = Date.now()): SidebarCourse[] {
  return courses
    .filter((c) => c.isfavourite || (!c.hidden && (c.enddate === 0 || c.enddate * 1000 > now)))
    .map((c) => ({
      id: c.id,
      shortname: c.shortname,
      fullname: c.fullname,
      starred: c.isfavourite,
    }));
}
