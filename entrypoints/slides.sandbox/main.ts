import { init } from 'pptx-preview';
import {
  SLIDES_READY,
  SLIDES_RENDER,
  SLIDES_RESULT,
  type SlidesMessage,
} from '@/src/features/preview/protocol';

/**
 * Sandboxed slide renderer: a unique origin with no extension APIs, so a malicious file
 * cannot reach the student's data or the extension. It renders what the parent sends and
 * reports back; it never fetches anything.
 */
const container = document.getElementById('slides')!;

const report = (message: SlidesMessage) => parent.postMessage(message, '*');

window.addEventListener('message', async (event) => {
  const data = event.data as SlidesMessage | undefined;
  if (event.source !== parent || data?.type !== SLIDES_RENDER) return;
  container.replaceChildren();
  try {
    const width = Math.min(Math.max(container.clientWidth - 32, 320), 1280);
    const previewer = init(container, {
      width,
      height: Math.round((width * 9) / 16),
      mode: 'list',
    });
    const pptx = (await previewer.preview(data.data)) as { slides?: unknown[] } | undefined;
    // Some generated decks parse without any slides; say so instead of showing a blank frame.
    if (!pptx?.slides?.length) throw new Error('No slides found');
    report({ type: SLIDES_RESULT, ok: true });
  } catch (error) {
    container.innerHTML =
      '<p class="message">These slides could not be shown. Download them instead.</p>';
    report({ type: SLIDES_RESULT, ok: false, error: String(error) });
  }
});

report({ type: SLIDES_READY });
