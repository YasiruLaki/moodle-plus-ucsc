import { browser, defineContentScript } from '#imports';
import { EXAM_EXCLUDES, MATCHES, isExamPage } from '@/src/adapter/ugvle';
import { loadFile } from '@/src/features/preview/load';
import { markPreviewable, previewTarget } from '@/src/features/preview/targets';
import { openViewer } from '@/src/features/preview/viewer';
import { ACTIVE_CLASS } from '@/src/original-mode';
import { getSettings } from '@/src/settings';

/**
 * Opens PDF and PowerPoint files in a viewer over the page instead of downloading them.
 * One delegated click listener; Ctrl/⌘/Shift/middle-click keep the browser's behaviour.
 */
export default defineContentScript({
  matches: MATCHES,
  excludeMatches: EXAM_EXCLUDES,
  runAt: 'document_idle',
  registration: 'runtime',
  async main() {
    if (isExamPage(new URL(location.href), navigator.userAgent)) return;
    if (!(await getSettings()).previewFiles) return;
    const slidesUrl = browser.runtime.getURL('/slides.html');

    document.addEventListener(
      'click',
      (event) => {
        if (!document.documentElement.classList.contains(ACTIVE_CLASS)) return;
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const anchor = (event.target as Element | null)?.closest?.('a');
        const target = anchor ? previewTarget(anchor) : null;
        if (!target) return;
        event.preventDefault();
        event.stopPropagation();
        openViewer(document, {
          title: target.title,
          href: target.href,
          slidesUrl,
          load: () => loadFile(target.href, fetch, target.kind),
        });
      },
      true,
    );

    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
    idle(() => markPreviewable(document));
  },
});
