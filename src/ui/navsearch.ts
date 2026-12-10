import { ORIGIN } from '../adapter/ugvle';
import { ICONS } from './icons';

export const NAV_SEARCH_ID = 'vle-nav-search';

/**
 * Adds a search pill to the top bar that runs Moodle's own course search. It is positioned
 * over the bar's empty middle, so adding it after load moves nothing.
 */
export function mountNavSearch(doc: Document): HTMLFormElement | null {
  const nav = doc.querySelector('nav.navbar');
  if (!nav || doc.getElementById(NAV_SEARCH_ID)) return null;
  const form = doc.createElement('form');
  form.id = NAV_SEARCH_ID;
  form.action = `${ORIGIN}/course/search.php`;
  form.method = 'get';
  form.setAttribute('role', 'search');
  form.innerHTML = `${ICONS.search}<label class="vle-sr" for="vle-nav-q">Search courses</label><input id="vle-nav-q" name="search" type="search" placeholder="Search courses…" autocomplete="off"><kbd aria-hidden="true">/</kbd>`;
  nav.append(form);

  // "/" focuses search, unless the page has its own search box (the dashboard does).
  doc.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.defaultPrevented) return;
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    if (doc.getElementById('vle-dashboard')) return;
    event.preventDefault();
    form.querySelector('input')?.focus();
  });
  return form;
}
