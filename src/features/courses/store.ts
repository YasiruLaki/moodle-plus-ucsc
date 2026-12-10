import { storage } from '#imports';
import type { Course } from '../../moodle/types';
import type { SidebarCourse } from '../../ui/sidebar';
import { toSidebarCourses } from './sidebar-courses';

/** Course list rarely changes; refresh at most every 30 minutes. */
export const COURSES_FRESH_MS = 30 * 60 * 1000;

export interface SavedCourses {
  savedAt: number;
  userId: string;
  items: SidebarCourse[];
}

export const coursesItem = storage.defineItem<SavedCourses | null>('local:courses', {
  fallback: null,
});

export async function saveCourses(courses: Course[], userId: string, now = Date.now()) {
  await coursesItem.setValue({ savedAt: now, userId, items: toSidebarCourses(courses, now) });
}
