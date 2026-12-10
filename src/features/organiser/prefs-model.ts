/** Per-course choices that live only in this browser: hidden from the dashboard, custom colour. */
export interface CoursePref {
  hidden?: boolean;
  color?: string;
}

export type CoursePrefs = Record<number, CoursePref>;

/** Returns the next prefs object; an empty pref is dropped so storage stays small. */
export function withPref(prefs: CoursePrefs, id: number, patch: CoursePref): CoursePrefs {
  const merged = { ...prefs[id], ...patch };
  const next = { ...prefs };
  if (!merged.hidden && !merged.color) delete next[id];
  else next[id] = merged;
  return next;
}
