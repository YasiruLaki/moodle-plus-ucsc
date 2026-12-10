/** Which files can be shown in the in-page viewer, and how to recognise them. */

export type PreviewKind = 'pdf' | 'pptx';

const EXTENSIONS: Record<string, PreviewKind> = { pdf: 'pdf', pptx: 'pptx' };

const MIME: Record<string, PreviewKind> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
};

/** From a file URL such as /pluginfile.php/123/mod_resource/content/1/Lecture%201.pdf */
export function kindFromUrl(href: string): PreviewKind | null {
  try {
    const url = new URL(href);
    if (!url.pathname.includes('/pluginfile.php/')) return null;
    const ext = url.pathname.split('.').pop()?.toLowerCase() ?? '';
    return EXTENSIONS[ext] ?? null;
  } catch {
    return null;
  }
}

/** Moodle's file-type icon on a resource activity: …/f/pdf or …/f/powerpoint. */
export function kindFromIcon(src: string | null | undefined): PreviewKind | null {
  if (!src) return null;
  if (/\/f\/pdf\b/.test(src)) return 'pdf';
  if (/\/f\/powerpoint\b/.test(src)) return 'pptx';
  return null;
}

export function kindFromMime(contentType: string | null): PreviewKind | null {
  const mime = contentType?.split(';')[0]?.trim().toLowerCase() ?? '';
  return MIME[mime] ?? null;
}

/** File name from a URL path, decoded, for the viewer title. */
export function fileName(href: string): string {
  try {
    const last = new URL(href).pathname.split('/').pop() ?? '';
    return decodeURIComponent(last) || 'File';
  } catch {
    return 'File';
  }
}
