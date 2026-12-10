import { browser, defineBackground } from '#imports';
import { MATCHES } from '@/src/adapter/ugvle';
import type { ContentMessage } from '@/src/messages';
import { SCRIPT_IDS, buildRegistrations } from '@/src/registration';
import { getSettings, settingsItem, type Settings } from '@/src/settings';

export default defineBackground(() => {
  // Registration calls must not interleave, or a quick double toggle can leave duplicates.
  let queue: Promise<void> = Promise.resolve();
  const syncContentScripts = () => {
    queue = queue
      .then(async () => {
        const settings = await getSettings();
        const existing = await browser.scripting.getRegisteredContentScripts({
          ids: [...SCRIPT_IDS],
        });
        if (existing.length) {
          await browser.scripting.unregisterContentScripts({ ids: existing.map((s) => s.id) });
        }
        const next = buildRegistrations(settings);
        if (next.length) await browser.scripting.registerContentScripts(next);
      })
      .catch((error: unknown) => console.error('[vle] content script registration failed', error));
    return queue;
  };

  const broadcast = async (message: ContentMessage) => {
    const tabs = await browser.tabs.query({ url: MATCHES });
    await Promise.allSettled(
      tabs.flatMap((tab) =>
        tab.id === undefined ? [] : [browser.tabs.sendMessage(tab.id, message)],
      ),
    );
  };

  browser.runtime.onInstalled.addListener(() => void syncContentScripts());
  browser.runtime.onStartup.addListener(() => void syncContentScripts());

  settingsItem.watch((next: Settings | null, prev: Settings | null) => {
    void syncContentScripts();
    if (next && next.enabled !== prev?.enabled) {
      void broadcast({ type: 'vle:set-enabled', enabled: next.enabled });
    }
  });
});
