import { browser, defineContentScript } from '#imports';
import {
  EXAM_EXCLUDES,
  MATCHES,
  detectPage,
  isExamPage,
  missingSelectors,
} from '@/src/adapter/ugvle';
import { reportPageHealth } from '@/src/breakage';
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
