import { browser, defineContentScript } from '#imports';
import {
  EXAM_EXCLUDES,
  MATCHES,
  currentUserId,
  detectPage,
  isExamPage,
  missingSelectors,
} from '@/src/adapter/ugvle';
import { reportPageHealth } from '@/src/breakage';
import { COURSES_FRESH_MS, coursesItem, saveCourses } from '@/src/features/courses/store';
import { fetchCourses } from '@/src/moodle/api';
import { requestBridgeInfo } from '@/src/moodle/bridge';
import { createMoodleClient } from '@/src/moodle/client';
import { mountNavSearch } from '@/src/ui/navsearch';
import { SIDEBAR_ID, fillSidebarCourses } from '@/src/ui/sidebar';
import type { ContentMessage, PageState } from '@/src/messages';
import {
  ACTIVE_CLASS,
  applyActive,
  isOriginalRequested,
  setOriginalRequested,
} from '@/src/original-mode';

/** Page router. Runs once the DOM is ready and loads only what this page needs. */
export default defineContentScript({
  matches: MATCHES,
  excludeMatches: EXAM_EXCLUDES,
  runAt: 'document_idle',
  registration: 'runtime',
  main() {
    const url = new URL(location.href);
    void fillCourses(url);
    if (document.documentElement.classList.contains(ACTIVE_CLASS)) mountNavSearch(document);
    const examSafe = isExamPage(url, navigator.userAgent);
    const page = detectPage(document.body);
    let enabled = true;

    // Breakage guard: if Moodle changed and selectors are missing, show stock UGVLE.
    const missing = missingSelectors(document, page);
    if (missing.length) applyActive(false);
    void reportPageHealth(page, missing);
    const canApply = () => enabled && !examSafe && missing.length === 0;

    const state = (): PageState => ({
      page,
      missing,
      active: document.documentElement.classList.contains(ACTIVE_CLASS),
      original: isOriginalRequested(url),
      examSafe,
    });

    browser.runtime.onMessage.addListener(
      (message: ContentMessage, _sender, sendResponse: (state: PageState) => void) => {
        switch (message.type) {
          case 'vle:get-state':
            break;
          case 'vle:set-original':
            setOriginalRequested(url, message.original);
            applyActive(canApply() && !message.original);
            break;
          case 'vle:set-enabled':
            enabled = message.enabled;
            applyActive(canApply() && !isOriginalRequested(url));
            break;
        }
        sendResponse(state());
      },
    );
  },
});

/** Lists the student's courses in the sidebar: cache first, refreshed every 30 minutes. */
async function fillCourses(url: URL) {
  const aside = document.getElementById(SIDEBAR_ID);
  if (!aside) return;
  const userId = currentUserId(document) ?? 'me';
  const saved = await coursesItem.getValue();
  const mine = saved?.userId === userId ? saved : null;
  if (mine) fillSidebarCourses(aside, mine.items, url);
  if (mine && Date.now() - mine.savedAt < COURSES_FRESH_MS) return;
  const info = await requestBridgeInfo();
  if (!info) return;
  try {
    await saveCourses(await fetchCourses(createMoodleClient(info)), userId);
    const fresh = await coursesItem.getValue();
    if (fresh) fillSidebarCourses(aside, fresh.items, url);
  } catch {
    // The navigation part of the sidebar works without the course list.
  }
}
