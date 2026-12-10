import { defineContentScript } from '#imports';
import { EXAM_EXCLUDES, MATCHES } from '@/src/adapter/ugvle';
import { BRIDGE_READY, BRIDGE_REQUEST, type BridgeInfo } from '@/src/moodle/bridge';

declare global {
  interface Window {
    M?: { cfg?: { sesskey?: string; wwwroot?: string; sessiontimeout?: string | number } };
  }
}

/**
 * Runs in the page's own JavaScript world to read M.cfg, which the isolated content script
 * cannot see. It answers requests with a DOM event and does nothing else.
 */
export default defineContentScript({
  matches: MATCHES,
  excludeMatches: EXAM_EXCLUDES,
  runAt: 'document_idle',
  world: 'MAIN',
  registration: 'runtime',
  main() {
    const reply = () => {
      const cfg = window.M?.cfg;
      if (!cfg?.sesskey || !cfg.wwwroot) return;
      const detail: BridgeInfo = {
        sesskey: cfg.sesskey,
        wwwroot: cfg.wwwroot,
        sessionTimeout: Number(cfg.sessiontimeout) || null,
      };
      document.dispatchEvent(new CustomEvent(BRIDGE_READY, { detail: JSON.stringify(detail) }));
    };
    document.addEventListener(BRIDGE_REQUEST, reply);
    reply();
  },
});
