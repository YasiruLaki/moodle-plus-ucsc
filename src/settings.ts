import { storage } from '#imports';
import { DEFAULT_THEME, type ThemeSettings } from './theme';

export interface Settings extends ThemeSettings {
  /** Global kill switch. When false, nothing is registered and every page is stock UGVLE. */
  enabled: boolean;
  /** Open PDF and PowerPoint files in a viewer over the page instead of downloading them. */
  previewFiles: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  previewFiles: true,
  ...DEFAULT_THEME,
};

export const settingsItem = storage.defineItem<Settings>('local:settings', {
  fallback: DEFAULT_SETTINGS,
  version: 1,
});

/** Reads settings, filling in defaults for keys added after the user's last save. */
export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await settingsItem.getValue()) };
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await settingsItem.setValue(next);
  return next;
}
