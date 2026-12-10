import { browser, defineBackground } from '#imports';
import { MATCHES } from '@/src/adapter/ugvle';
import { badgeFor } from '@/src/features/deadlines/badge';
import { deadlinesItem } from '@/src/features/deadlines/store';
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

  const updateBadge = async () => {
    const saved = await deadlinesItem.getValue();
    const settings = await getSettings();
    const badge = settings.enabled
      ? badgeFor(saved?.items ?? [], Date.now())
      : { text: '', color: '#2459e0', title: 'VLE: off' };
    await browser.action.setBadgeText({ text: badge.text });
    await browser.action.setBadgeBackgroundColor({ color: badge.color });
    await browser.action.setTitle({ title: badge.title });
  };

  // Time passes even when nothing changes, so recount on a 30-minute alarm.
  const BADGE_ALARM = 'vle-badge';
  const ensureAlarm = async () => {
    if (!(await browser.alarms.get(BADGE_ALARM))) {
      await browser.alarms.create(BADGE_ALARM, { periodInMinutes: 30 });
    }
  };

  browser.runtime.onInstalled.addListener(() => {
    void syncContentScripts();
    void ensureAlarm();
    void updateBadge();
  });
  browser.runtime.onStartup.addListener(() => {
    void syncContentScripts();
    void ensureAlarm();
    void updateBadge();
  });
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === BADGE_ALARM) void updateBadge();
  });
  deadlinesItem.watch(() => void updateBadge());

  settingsItem.watch((next: Settings | null, prev: Settings | null) => {
    void syncContentScripts();
    void updateBadge();
    if (next && next.enabled !== prev?.enabled) {
      void broadcast({ type: 'vle:set-enabled', enabled: next.enabled });
    }
  });
});
