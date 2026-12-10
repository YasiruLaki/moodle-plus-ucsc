// Mounts the real dashboard into the preview frame with sample data.
import { mountDashboard } from '@/src/features/dashboard/mount';
import { sampleDashboard } from '@/src/features/dashboard/sample';

const now = Date.now();
const update = mountDashboard(document);
update?.({
  state: {
    status: 'ready',
    data: sampleDashboard(now),
    savedAt: now - 3 * 60_000,
    refreshing: false,
  },
  now,
  user: { name: 'I.K.Y.L. Samarasekara', initials: 'IS' },
  onRefresh: () => {},
});
