import { browser, defineContentScript } from '#imports';
import { EXAM_EXCLUDES, MATCHES, isExamPage } from '@/src/adapter/ugvle';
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
    let enabled = true;

    const state = (): PageState => ({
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
            applyActive(enabled && !examSafe && !message.original);
            break;
          case 'vle:set-enabled':
            enabled = message.enabled;
            applyActive(enabled && !examSafe && !isOriginalRequested(url));
            break;
        }
        sendResponse(state());
      },
    );
  },
});
