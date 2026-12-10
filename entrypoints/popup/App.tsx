import { useEffect, useState } from 'preact/hooks';
import { browser } from '#imports';
import { ORIGIN, isExamPage } from '@/src/adapter/ugvle';
import { APP_NAME, APP_SHORT_NAME, DISCLAIMER } from '@/src/brand';
import type { ContentMessage, PageState } from '@/src/messages';
import { getSettings, updateSettings, type Settings } from '@/src/settings';

interface ActiveTab {
  id: number;
  url: URL;
}

async function getActiveTab(): Promise<ActiveTab | null> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.id === undefined || !tab.url?.startsWith(ORIGIN)) return null;
  return { id: tab.id, url: new URL(tab.url) };
}

async function send(tab: ActiveTab, message: ContentMessage): Promise<PageState | null> {
  try {
    return (await browser.tabs.sendMessage(tab.id, message)) as PageState;
  } catch {
    // No content script: the page was loaded while the extension was off.
    return null;
  }
}

export function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [tab, setTab] = useState<ActiveTab | null>(null);
  const [page, setPage] = useState<PageState | null>(null);

  useEffect(() => {
    void getSettings().then(setSettings);
    void getActiveTab().then(async (t) => {
      setTab(t);
      if (t) setPage(await send(t, { type: 'vle:get-state' }));
    });
  }, []);

  const toggleEnabled = async () => {
    if (!settings) return;
    setSettings(await updateSettings({ enabled: !settings.enabled }));
  };

  const toggleOriginal = async () => {
    if (!tab || !page) return;
    setPage(await send(tab, { type: 'vle:set-original', original: !page.original }));
  };

  const examSafe = tab ? isExamPage(tab.url, navigator.userAgent) : false;

  return (
    <main class="popup">
      <header class="head">
        <span class="mark" aria-hidden="true">
          {APP_SHORT_NAME}
        </span>
        <div>
          <h1>{APP_SHORT_NAME}</h1>
          <p class="sub">{APP_NAME}</p>
        </div>
      </header>

      <label class="row">
        <span>
          <strong>Enhancements</strong>
          <small>{settings?.enabled === false ? 'Off everywhere' : 'On for UGVLE'}</small>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={settings?.enabled ?? true}
          disabled={!settings}
          onChange={toggleEnabled}
        />
      </label>

      {tab && examSafe && <p class="note">Off on quiz attempts (exam-safe mode).</p>}

      {tab && !examSafe && settings?.enabled && (
        <button class="button" type="button" disabled={!page} onClick={toggleOriginal}>
          {page === null
            ? 'Reload the page to use VLE here'
            : page.original
              ? 'Back to the new look'
              : 'View original on this page'}
        </button>
      )}

      {settings && !settings.enabled && tab && (
        <p class="note">Reload UGVLE tabs to finish switching.</p>
      )}

      <footer class="foot">{DISCLAIMER}</footer>
    </main>
  );
}
