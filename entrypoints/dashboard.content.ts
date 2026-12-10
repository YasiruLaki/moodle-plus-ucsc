import { defineContentScript } from '#imports';
import {
  DASHBOARD_MATCHES,
  EXAM_EXCLUDES,
  currentUserId,
  detectPage,
  isExamPage,
  missingSelectors,
} from '@/src/adapter/ugvle';
import { swr, writeCache } from '@/src/cache/swr';
import type { DashboardUser, LoadState } from '@/src/features/dashboard/Dashboard';
import { mountDashboard } from '@/src/features/dashboard/mount';
import { saveCourses } from '@/src/features/courses/store';
import { saveDeadlines } from '@/src/features/deadlines/store';
import { setFavourite } from '@/src/features/organiser/favourites';
import { coursePrefsItem, withPref, type CoursePrefs } from '@/src/features/organiser/prefs';
import { initialsOf } from '@/src/features/profile/name';
import { loadDisplayName } from '@/src/features/profile/store';
import { fetchDashboard, type DashboardData } from '@/src/moodle/api';
import type { Course } from '@/src/moodle/types';
import { requestBridgeInfo } from '@/src/moodle/bridge';
import { MoodleError, createMoodleClient } from '@/src/moodle/client';
import { ACTIVE_CLASS } from '@/src/original-mode';

const mark = (name: string) => import.meta.env.DEV && performance.mark(`vle:${name}`);

/** Deadline-first dashboard. Registered only for the dashboard URL, so other pages never load it. */
export default defineContentScript({
  matches: DASHBOARD_MATCHES,
  excludeMatches: EXAM_EXCLUDES,
  runAt: 'document_idle',
  registration: 'runtime',
  main() {
    mark('dashboard-start');
    const root = document.documentElement;
    if (!root.classList.contains(ACTIVE_CLASS)) return;
    if (isExamPage(new URL(location.href), navigator.userAgent)) return;
    if (detectPage(document.body) !== 'dashboard') return;
    if (missingSelectors(document, 'dashboard').length) return;

    const update = mountDashboard(document);
    if (!update) return;
    mark('dashboard-mounted');

    let state: LoadState = { status: 'loading' };
    let user: DashboardUser | null = null;
    let prefs: CoursePrefs = {};

    const star = async (course: Course, starred: boolean) => {
      if (state.status !== 'ready') return;
      const flip = (value: boolean) =>
        state.status === 'ready' &&
        set({
          ...state,
          data: {
            ...state.data,
            courses: state.data.courses.map((c) =>
              c.id === course.id ? { ...c, isfavourite: value } : c,
            ),
          },
        });
      flip(starred); // optimistic; Moodle confirms below
      try {
        const info = await requestBridgeInfo();
        if (!info) throw new Error('Not signed in');
        await setFavourite(createMoodleClient(info), course.id, starred);
        if (state.status === 'ready') {
          await writeCache(cacheKey, state.data);
          void saveCourses(state.data.courses, userId);
        }
      } catch {
        flip(!starred);
        if (state.status === 'ready')
          set({ ...state, error: 'Could not update the star in UGVLE.' });
      }
    };

    const draw = () =>
      update({
        state,
        user,
        prefs,
        now: Date.now(),
        onRefresh: () => void load(0),
        organiser: {
          onStar: (course, starred) => void star(course, starred),
          onPref: (course, patch) =>
            void coursePrefsItem.setValue(withPref(prefs, course.id, patch)),
        },
      });
    const set = (next: LoadState) => {
      state = next;
      draw();
    };
    draw();

    const userId = currentUserId(document) ?? 'me';
    const cacheKey = `dashboard:${userId}`;
    void coursePrefsItem.getValue().then((value) => {
      prefs = value;
      draw();
    });
    coursePrefsItem.watch((value) => {
      prefs = value;
      draw();
    });
    void loadDisplayName(userId, (name) => {
      user = { name, initials: initialsOf(name) };
      draw();
    });

    const load = async (freshForMs?: number) => {
      if (state.status === 'ready') set({ ...state, refreshing: true, error: undefined });
      await swr<DashboardData>(
        cacheKey,
        async () => {
          const info = await requestBridgeInfo();
          if (!info) throw new Error('Not signed in to UGVLE');
          return fetchDashboard(createMoodleClient(info));
        },
        {
          freshForMs,
          onData: (data, meta) => {
            mark(meta.fresh ? 'dashboard-fresh' : 'dashboard-cache');
            // Share fresh deadlines with the page chips and the toolbar badge.
            if (meta.fresh) {
              void saveDeadlines(data.deadlines, userId);
              void saveCourses(data.courses, userId);
            }
            set({ status: 'ready', data, savedAt: meta.savedAt, refreshing: !meta.fresh });
          },
          onError: (error) => {
            const message =
              error instanceof MoodleError && error.sessionExpired
                ? 'Session expired. Reload to sign in again.'
                : 'Could not refresh. Showing saved data.';
            set(
              state.status === 'ready'
                ? { ...state, refreshing: false, error: message }
                : { status: 'error', error: 'Could not load deadlines. Try reloading the page.' },
            );
          },
        },
      );
      if (state.status === 'ready' && state.refreshing) set({ ...state, refreshing: false });
    };

    void load();
    // Countdowns are minute-precise; redraw when the student comes back to the tab.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') draw();
    });
  },
});
