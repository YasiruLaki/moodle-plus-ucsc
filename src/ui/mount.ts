/**
 * Mounts extension UI inside a Shadow DOM so its styles and Moodle's never touch, and
 * neither triggers style recalculation in the other. Design tokens (--vle-*) still flow in
 * from html.vle-on because custom properties inherit through the shadow boundary.
 */
export function mountShadow(
  anchor: Element,
  position: InsertPosition,
  options: { id: string; css: string },
): { host: HTMLElement; root: HTMLElement } {
  anchor.ownerDocument.getElementById(options.id)?.remove();
  const host = anchor.ownerDocument.createElement('vle-root');
  host.id = options.id;
  anchor.insertAdjacentElement(position, host);
  const shadow = host.attachShadow({ mode: 'open' });
  // A <style> element rather than adoptedStyleSheets: constructed sheets do not cross from
  // a content script's isolated world in every browser.
  const style = anchor.ownerDocument.createElement('style');
  style.textContent = options.css;
  const root = anchor.ownerDocument.createElement('div');
  shadow.append(style, root);
  return { host, root };
}
