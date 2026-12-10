// Mounts the real dashboard into the preview frame with sample data and a working organiser.
import type { LoadState } from '@/src/features/dashboard/Dashboard';
import { mountDashboard } from '@/src/features/dashboard/mount';
import { sampleDashboard } from '@/src/features/dashboard/sample';
import { withPref, type CoursePrefs } from '@/src/features/organiser/prefs-model';

const now = Date.now();
const update = mountDashboard(document);
const data = sampleDashboard(now);
let state: LoadState = { status: 'ready', data, savedAt: now - 3 * 60_000, refreshing: false };
let prefs: CoursePrefs = { [data.courses[2]!.id]: { color: '#30a46c' } };

const draw = () =>
  update?.({
    state,
    now,
    prefs,
    user: { name: 'I.K.Y.L. Samarasekara', initials: 'IS' },
    onRefresh: () => {},
    organiser: {
      onStar: (course, starred) => {
        if (state.status !== 'ready') return;
        state = {
          ...state,
          data: {
            ...state.data,
            courses: state.data.courses.map((c) =>
              c.id === course.id ? { ...c, isfavourite: starred } : c,
            ),
          },
        };
        draw();
      },
      onPref: (course, patch) => {
        prefs = withPref(prefs, course.id, patch);
        draw();
      },
    },
  });
draw();
