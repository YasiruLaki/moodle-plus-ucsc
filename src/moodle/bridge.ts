import { ORIGIN, findSesskeyInDom } from '../adapter/ugvle';

export const BRIDGE_REQUEST = 'vle:bridge-request';
export const BRIDGE_READY = 'vle:bridge-ready';

export interface BridgeInfo {
  sesskey: string;
  wwwroot: string;
  /** Session timeout in seconds, from M.cfg.sessiontimeout. */
  sessionTimeout: number | null;
}

/**
 * Asks the main-world bridge for Moodle's config. The bridge and this script both run at
 * document_idle in no fixed order, so listen first, then ask; fall back to the DOM.
 */
export function requestBridgeInfo(
  doc: Document = document,
  timeoutMs = 400,
): Promise<BridgeInfo | null> {
  return new Promise((resolve) => {
    const finish = (info: BridgeInfo | null) => {
      doc.removeEventListener(BRIDGE_READY, onReady);
      clearTimeout(timer);
      resolve(info);
    };
    const onReady = (event: Event) => {
      try {
        // Detail is a JSON string: objects do not cross from the main world to the isolated one.
        finish(JSON.parse((event as CustomEvent<string>).detail) as BridgeInfo);
      } catch {
        finish(null);
      }
    };
    const timer = setTimeout(() => {
      const sesskey = findSesskeyInDom(doc);
      finish(sesskey ? { sesskey, wwwroot: ORIGIN, sessionTimeout: null } : null);
    }, timeoutMs);
    doc.addEventListener(BRIDGE_READY, onReady);
    doc.dispatchEvent(new CustomEvent(BRIDGE_REQUEST));
  });
}
