import { defineContentScript } from '#imports';
import { EXAM_EXCLUDES, MATCHES, isExamPage } from '@/src/adapter/ugvle';
import { applyActive, isOriginalRequested } from '@/src/original-mode';

/**
 * Runs at document_start, before any DOM exists. It adds one class to <html> and does
 * nothing else: all theme CSS is scoped under that class, so this is the only work on the
 * critical path.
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
  },
});
