import type { Browser } from '#imports';
import { CHIP_MATCHES, DASHBOARD_MATCHES, EXAM_EXCLUDES, MATCHES } from './adapter/ugvle';
import type { Settings } from './settings';
import { themeStylesheets } from './theme';

type Registration = Browser.scripting.RegisteredContentScript;

export const SCRIPT_IDS = [
  'vle-early',
  'vle-bridge',
  'vle-main',
  'vle-dashboard',
  'vle-chips',
] as const;

/**
 * Builds the exact content scripts to register for the given settings. Decided in the
 * service worker whenever settings change, so pages never wait on a storage read.
 */
export function buildRegistrations(settings: Settings): Registration[] {
  if (!settings.enabled) return [];
  const common = {
    matches: MATCHES,
    excludeMatches: EXAM_EXCLUDES,
    persistAcrossSessions: true,
  };
  return [
    {
      ...common,
      id: 'vle-early',
      css: themeStylesheets(settings),
      js: ['content-scripts/early.js'],
      runAt: 'document_start',
    },
    {
      ...common,
      id: 'vle-bridge',
      js: ['content-scripts/bridge.js'],
      runAt: 'document_idle',
      world: 'MAIN',
    },
    {
      ...common,
      id: 'vle-main',
      js: ['content-scripts/main.js'],
      runAt: 'document_idle',
    },
    {
      ...common,
      // Page modules are registered per URL, so each page loads only the code it needs.
      matches: DASHBOARD_MATCHES,
      id: 'vle-dashboard',
      js: ['content-scripts/dashboard.js'],
      runAt: 'document_idle',
    },
    {
      ...common,
      matches: CHIP_MATCHES,
      id: 'vle-chips',
      js: ['content-scripts/chips.js'],
      runAt: 'document_idle',
    },
    {
      ...common,
      id: 'vle-files',
      js: ['content-scripts/files.js'],
      runAt: 'document_idle',
    },
  ];
}
