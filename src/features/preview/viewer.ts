import { SLIDES_READY, SLIDES_RENDER, SLIDES_RESULT, type SlidesMessage } from './protocol';
import type { LoadedFile } from './load';
import css from './viewer.css?raw';

export const VIEWER_ID = 'vle-file-viewer';

export interface ViewerOptions {
  /** Title shown while loading (the activity name). */
  title: string;
  /** Original link, used for "Download" until the file URL is known. */
  href: string;
  load: () => Promise<LoadedFile>;
  /** URL of the sandboxed slide renderer page. */
  slidesUrl: string;
}

const MIME = {
  pdf: 'application/pdf',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

function downloadUrl(href: string): string {
  const url = new URL(href);
  if (url.pathname.includes('/pluginfile.php/')) url.searchParams.set('forcedownload', '1');
  return url.href;
}

/**
 * Opens a file in a dialog over the page instead of downloading it. PDFs use the browser's
 * own viewer; slides are rendered in a sandboxed extension page. Returns a close function.
 */
export function openViewer(doc: Document, options: ViewerOptions): () => void {
  doc.getElementById(VIEWER_ID)?.remove();
  const opener = doc.activeElement as HTMLElement | null;
  const host = doc.createElement('vle-root');
  host.id = VIEWER_ID;
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>${css}</style>
    <div class="backdrop">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="t">
        <div class="bar">
          <span class="kind" hidden></span>
          <h2 id="t"></h2>
          <a class="secondary open" target="_blank" rel="noopener" hidden>Open in new tab</a>
          <a class="download">Download</a>
          <button class="close" type="button" aria-label="Close preview">×</button>
        </div>
        <div class="body"><div class="status" role="status">Opening…</div></div>
      </div>
    </div>`;
  const $ = <T extends Element>(s: string) => shadow.querySelector<T>(s)!;
  $('h2').textContent = options.title;
  $<HTMLAnchorElement>('.download').href = downloadUrl(options.href);
  doc.body.append(host);

  let objectUrl: string | null = null;
  let onMessage: ((e: MessageEvent) => void) | null = null;
  const close = () => {
    host.remove();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    if (onMessage) window.removeEventListener('message', onMessage);
    doc.removeEventListener('keydown', onKey, true);
    opener?.focus?.();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };
  doc.addEventListener('keydown', onKey, true);
  $('.close').addEventListener('click', close);
  $('.backdrop').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });
  $<HTMLButtonElement>('.close').focus();

  const status = (text: string) => {
    const el = $('.status');
    el.textContent = text;
    (el as HTMLElement).hidden = false;
  };

  options
    .load()
    .then((file) => {
      if (!host.isConnected) return;
      $('h2').textContent = file.name;
      const kind = $<HTMLElement>('.kind');
      kind.textContent = file.kind;
      kind.hidden = false;
      $<HTMLAnchorElement>('.download').href = downloadUrl(file.url);
      const frame = doc.createElement('iframe');
      frame.title = file.name;

      if (file.kind === 'pdf') {
        objectUrl = URL.createObjectURL(new Blob([file.data], { type: MIME.pdf }));
        frame.src = objectUrl;
        const open = $<HTMLAnchorElement>('.open');
        open.href = objectUrl;
        open.hidden = false;
        ($('.status') as HTMLElement).hidden = true;
      } else {
        frame.src = options.slidesUrl;
        onMessage = (event) => {
          if (event.source !== frame.contentWindow) return;
          const msg = event.data as SlidesMessage;
          if (msg?.type === SLIDES_READY) {
            frame.contentWindow!.postMessage({ type: SLIDES_RENDER, data: file.data }, '*', [
              file.data,
            ]);
          } else if (msg?.type === SLIDES_RESULT) {
            if (msg.ok) ($('.status') as HTMLElement).hidden = true;
            else status('These slides could not be shown. Use Download instead.');
          }
        };
        window.addEventListener('message', onMessage);
        status('Rendering slides…');
      }
      $('.body').prepend(frame);
    })
    .catch((error: unknown) => {
      if (host.isConnected)
        status(error instanceof Error ? error.message : 'Could not open the file.');
    });

  return close;
}
