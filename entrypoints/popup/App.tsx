import { useEffect, useState } from 'preact/hooks';
import { browser } from '#imports';
import { ORIGIN, isExamPage } from '@/src/adapter/ugvle';
import { APP_NAME, APP_SHORT_NAME, DISCLAIMER } from '@/src/brand';
import { degradedItem } from '@/src/breakage';
import type { ContentMessage, PageState } from '@/src/messages';
import { getSettings, updateSettings, type Settings } from '@/src/settings';
import { ACCENTS, type Density, type ThemeMode } from '@/src/theme';

const ACCENT_SWATCH: Record<(typeof ACCENTS)[number], string> = {
  ugvle: '#0b6f8f',
  blue: '#2459e0',
  teal: '#0b7a6f',
  purple: '#6a3fc1',
  orange: '#c25400',
  rose: '#c2185b',
};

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
  const [needsReload, setNeedsReload] = useState(false);
  const [degraded, setDegraded] = useState(false);

  useEffect(() => {
    void getSettings().then(setSettings);
    void degradedItem.getValue().then((pages) => setDegraded(Object.keys(pages).length > 0));
    void getActiveTab().then(async (t) => {
      setTab(t);
      if (t) setPage(await send(t, { type: 'vle:get-state' }));
    });
  }, []);

  const toggleEnabled = async () => {
    if (!settings) return;
    setSettings(await updateSettings({ enabled: !settings.enabled }));
  };

  // Stylesheets are registered before page load, so appearance changes apply on reload.
  const updateAppearance = async (patch: Partial<Settings>) => {
    setSettings(await updateSettings(patch));
    setNeedsReload(true);
  };

  const reloadTab = async () => {
    if (tab) await browser.tabs.reload(tab.id);
    setNeedsReload(false);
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

      {page && page.missing.length > 0 && (
        <p class="note warn">This page changed after a UGVLE update, so it is shown as original.</p>
      )}
      {degraded && !page?.missing.length && (
        <p class="note warn">Some pages are in original mode after a UGVLE update.</p>
      )}

      {tab && !examSafe && settings?.enabled && (
        <button class="button" type="button" disabled={!page} onClick={toggleOriginal}>
          {page === null
            ? 'Reload the page to use VLE here'
            : page.original
              ? 'Back to the new look'
              : 'View original on this page'}
        </button>
      )}

      {settings?.enabled && (
        <label class="row">
          <span>
            <strong>Preview files</strong>
            <small>Open PDFs and slides without downloading</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={settings.previewFiles}
            onChange={() => void updateAppearance({ previewFiles: !settings.previewFiles })}
          />
        </label>
      )}

      {settings?.enabled && (
        <section class="group" aria-label="Appearance">
          <Segmented<ThemeMode>
            label="Theme"
            value={settings.theme}
            options={[
              ['light', 'Light'],
              ['dark', 'Dark'],
              ['system', 'System'],
            ]}
            onChange={(theme) => updateAppearance({ theme })}
          />
          <Segmented<Density>
            label="Density"
            value={settings.density}
            options={[
              ['comfortable', 'Comfortable'],
              ['compact', 'Compact'],
            ]}
            onChange={(density) => updateAppearance({ density })}
          />
          <div class="field">
            <span class="label">Accent</span>
            <div class="swatches" role="radiogroup" aria-label="Accent colour">
              {ACCENTS.map((accent) => (
                <button
                  key={accent}
                  type="button"
                  role="radio"
                  aria-checked={settings.accent === accent}
                  aria-label={accent}
                  title={accent}
                  class="swatch"
                  style={{ background: ACCENT_SWATCH[accent] }}
                  onClick={() => updateAppearance({ accent })}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {needsReload && tab && (
        <button class="button primary" type="button" onClick={reloadTab}>
          Reload page to apply
        </button>
      )}

      {settings && !settings.enabled && tab && (
        <p class="note">Reload UGVLE tabs to finish switching.</p>
      )}

      <footer class="foot">{DISCLAIMER}</footer>
    </main>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}

function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div class="field">
      <span class="label">{label}</span>
      <div class="segmented" role="radiogroup" aria-label={label}>
        {options.map(([key, text]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={value === key}
            onClick={() => onChange(key)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
