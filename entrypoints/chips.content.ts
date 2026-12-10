import { defineContentScript } from '#imports';
import {
  CHIP_MATCHES,
  EXAM_EXCLUDES,
  currentUserId,
  detectPage,
  isExamPage,
} from '@/src/adapter/ugvle';
import { FRESH_FOR_MS } from '@/src/cache/swr';
import { mountCourseStats } from '@/src/features/course/stats';
import { annotateActivity, annotateCourse } from '@/src/features/deadlines/chips';
import { deadlinesItem, saveDeadlines } from '@/src/features/deadlines/store';
import { fetchDeadlines } from '@/src/moodle/api';
import { requestBridgeInfo } from '@/src/moodle/bridge';
import { createMoodleClient } from '@/src/moodle/client';
import type { Deadline } from '@/src/moodle/types';
import { ACTIVE_CLASS } from '@/src/original-mode';

/** Course header stats, and countdown chips on course, assignment and quiz pages. */
export default defineContentScript({
  matches: CHIP_MATCHES,
  excludeMatches: EXAM_EXCLUDES,
  runAt: 'document_idle',
  registration: 'runtime',
  async main() {
    if (!document.documentElement.classList.contains(ACTIVE_CLASS)) return;
    if (isExamPage(new URL(location.href), navigator.userAgent)) return;
    const page = detectPage(document.body);
    if (page === 'course') mountCourseStats(document);
    const annotate = (items: Deadline[]) =>
      page === 'course'
        ? annotateCourse(document, items, Date.now())
        : annotateActivity(document, items, Date.now());

    const userId = currentUserId(document) ?? 'me';
    const saved = await deadlinesItem.getValue();
    const mine = saved?.userId === userId ? saved : null;
    if (mine) annotate(mine.items);
    if (mine && Date.now() - mine.savedAt < FRESH_FOR_MS) return;

    const info = await requestBridgeInfo();
    if (!info) return;
    try {
      const items = await fetchDeadlines(createMoodleClient(info));
      await saveDeadlines(items, userId);
      annotate(items);
    } catch {
      // Chips are a nicety: keep whatever the cache showed.
    }
  },
});
