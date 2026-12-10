/**
 * "View original": restores stock UGVLE on one page for the rest of the tab's session.
 *
 * Kept in sessionStorage because the early script must decide synchronously, before the
 * first paint, and sessionStorage is the only synchronous store a content script can read.
 */

export const ACTIVE_CLASS = 'vle-on';

const key = (url: URL) => `vle:original:${url.pathname}${url.search}`;

export function isOriginalRequested(url: URL, store: Storage = sessionStorage): boolean {
  try {
    return store.getItem(key(url)) === '1';
  } catch {
    return false;
  }
}

export function setOriginalRequested(
  url: URL,
  original: boolean,
  store: Storage = sessionStorage,
): void {
  try {
    if (original) store.setItem(key(url), '1');
    else store.removeItem(key(url));
  } catch {
    // Storage blocked: the toggle still applies until the next reload.
  }
}

/** Applies or removes the reskin on the live page. */
export function applyActive(active: boolean, root: Element = document.documentElement): void {
  root.classList.toggle(ACTIVE_CLASS, active);
}
