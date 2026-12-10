import { storage } from '#imports';
import type { CoursePrefs } from './prefs-model';

export * from './prefs-model';

export const coursePrefsItem = storage.defineItem<CoursePrefs>('local:course-prefs', {
  fallback: {},
});
