import { defineContentScript } from '#imports';
import { EXAM_EXCLUDES, MATCHES, isExamPage } from '@/src/adapter/ugvle';
import { applyActive, isOriginalRequested } from '@/src/original-mode';
import { SIDEBAR_CLASS } from '@/src/ui/layout';
import { buildSidebar } from '@/src/ui/sidebar';

/**
 * Runs at document_start, before any DOM exists. It adds the theme class to <html> (all theme
 * CSS is scoped under it) and the sidebar, so the new layout is in the first painted frame.
 */
export default defineContentScript({
  matches: MATCHES,
  excludeMatches: EXAM_EXCLUDES,
  runAt: 'document_start',
  registration: 'runtime',
  main() {
    const url = new URL(location.href);
    if (isExamPage(url, navigator.userAgent) || isOriginalRequested(url)) return;
    applyActive(true);
    // The sidebar is part of the first frame too; the login page has no navigation.
    if (!url.pathname.startsWith('/login/')) {
      document.documentElement.classList.add(SIDEBAR_CLASS);
      buildSidebar(document, url);
    }
  },
});
