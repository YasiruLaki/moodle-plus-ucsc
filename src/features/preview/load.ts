import { fileName, kindFromMime, kindFromUrl, type PreviewKind } from './detect';

export interface LoadedFile {
  kind: PreviewKind;
  name: string;
  /** Final file URL, for "Open in new tab" and "Download". */
  url: string;
  data: ArrayBuffer;
}

export class PreviewError extends Error {}

/** Files above this size open normally instead; slides are parsed in memory. */
export const MAX_BYTES = 60 * 1024 * 1024;

/**
 * Fetches a resource with the student's own session. A resource activity link
 * (/mod/resource/view.php?id=…) is asked to redirect straight to its file; if Moodle answers
 * with an HTML page instead, the file link inside it is followed.
 */
/** Checks the first bytes, for servers that send files as application/octet-stream. */
export function sniffKind(data: ArrayBuffer): PreviewKind | null {
  const head = new Uint8Array(data.slice(0, 4));
  if (head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46) return 'pdf'; // %PDF
  if (head[0] === 0x50 && head[1] === 0x4b) return 'pptx'; // PK (zip); confirmed by the hint
  return null;
}

export async function loadFile(
  href: string,
  doFetch: typeof fetch = fetch,
  /** The kind the link promised (from Moodle's file icon), used when the server is vague. */
  expected?: PreviewKind,
): Promise<LoadedFile> {
  const url = new URL(href);
  if (url.pathname === '/mod/resource/view.php') url.searchParams.set('redirect', '1');
  let response = await doFetch(url.href, { credentials: 'same-origin' });
  if (!response.ok)
    throw new PreviewError(`The file could not be opened (HTTP ${response.status}).`);

  if (/text\/html/.test(response.headers.get('content-type') ?? '')) {
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    const link = [...doc.querySelectorAll<HTMLAnchorElement>('a[href*="/pluginfile.php/"]')].find(
      (a) => kindFromUrl(a.href),
    );
    if (!link) throw new PreviewError('This resource is not a PDF or PowerPoint file.');
    response = await doFetch(link.href, { credentials: 'same-origin' });
    if (!response.ok)
      throw new PreviewError(`The file could not be opened (HTTP ${response.status}).`);
  }

  const finalUrl = response.url || url.href;
  const size = Number(response.headers.get('content-length') ?? 0);
  if (size > MAX_BYTES) throw new PreviewError('This file is too large to preview.');
  const data = await response.arrayBuffer();
  const sniffed = sniffKind(data);
  const declared = kindFromMime(response.headers.get('content-type')) ?? kindFromUrl(finalUrl);
  // Trust the declared type; otherwise accept the bytes only if they match what was promised.
  const kind =
    declared ?? (sniffed && (sniffed === 'pdf' || expected === sniffed) ? sniffed : null);
  if (!kind) throw new PreviewError('This file type cannot be previewed.');
  return { kind, name: fileName(finalUrl), url: finalUrl, data };
}
