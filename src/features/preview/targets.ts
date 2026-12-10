import { kindFromIcon, kindFromUrl, type PreviewKind } from './detect';

export interface PreviewTarget {
  kind: PreviewKind;
  href: string;
  title: string;
}

const RESOURCE = 'li.activity.modtype_resource';

function activityTitle(activity: Element | null, fallback: string): string {
  const name = activity?.querySelector('.instancename');
  // Moodle appends a hidden " File" label inside the name; take only the visible text.
  const text = name?.firstChild?.textContent?.trim();
  return text || fallback;
}

/** Decides whether a clicked link is a PDF or PowerPoint file the viewer can show. */
export function previewTarget(anchor: HTMLAnchorElement): PreviewTarget | null {
  const href = anchor.href;
  if (!href) return null;
  const direct = kindFromUrl(href);
  if (direct) {
    return { kind: direct, href, title: anchor.textContent?.trim() || 'File' };
  }
  const activity = anchor.closest(RESOURCE);
  if (!activity || !new URL(href).pathname.startsWith('/mod/resource/view.php')) return null;
  const kind = kindFromIcon(activity.querySelector<HTMLImageElement>('img.activityicon')?.src);
  return kind ? { kind, href, title: activityTitle(activity, 'File') } : null;
}

/** Marks previewable resources so CSS can show a "Preview" hint. Returns how many. */
export function markPreviewable(doc: Document): number {
  let count = 0;
  for (const activity of doc.querySelectorAll(RESOURCE)) {
    const kind = kindFromIcon(activity.querySelector<HTMLImageElement>('img.activityicon')?.src);
    if (kind) {
      activity.setAttribute('data-vle-preview', kind);
      count++;
    }
  }
  return count;
}
