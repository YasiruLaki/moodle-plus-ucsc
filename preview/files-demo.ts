// Opens resources in the real file viewer, serving the sample files from fixtures/files.
import { loadFile } from '@/src/features/preview/load';
import { markPreviewable, previewTarget } from '@/src/features/preview/targets';
import { openViewer } from '@/src/features/preview/viewer';

const SAMPLE = { pdf: '/fixtures/files/sample.pdf', pptx: '/fixtures/files/sample.pptx' };

markPreviewable(document);
document.addEventListener(
  'click',
  (event) => {
    const anchor = (event.target as Element | null)?.closest?.('a');
    const target = anchor ? previewTarget(anchor) : null;
    if (!target) return;
    event.preventDefault();
    openViewer(document, {
      title: target.title,
      href: target.href,
      slidesUrl: new URL('/entrypoints/slides.sandbox/index.html', document.baseURI).href,
      load: () => loadFile(new URL(SAMPLE[target.kind], document.baseURI).href, fetch, target.kind),
    });
  },
  true,
);
