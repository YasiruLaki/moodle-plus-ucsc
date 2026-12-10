/**
 * Maps theme settings to the static stylesheets that implement them. The service worker
 * registers this list with the early content script, so the browser injects it before
 * any DOM is built and the old UI never paints.
 */

export type ThemeMode = 'light' | 'dark' | 'system';
export type Density = 'comfortable' | 'compact';
export const ACCENTS = ['ugvle', 'blue', 'teal', 'purple', 'orange', 'rose'] as const;
export type Accent = (typeof ACCENTS)[number];

export interface ThemeSettings {
  theme: ThemeMode;
  density: Density;
  accent: Accent;
}

export const DEFAULT_THEME: ThemeSettings = {
  theme: 'system',
  density: 'comfortable',
  accent: 'ugvle',
};

/** One stylesheet per page type, each scoped to its page in CSS. */
export const PAGE_STYLESHEETS = [
  'styles/pages/login.css',
  'styles/pages/home.css',
  'styles/pages/dashboard.css',
  'styles/pages/mycourses.css',
  'styles/pages/course.css',
  'styles/pages/activity.css',
  'styles/pages/calendar.css',
  'styles/pages/messages.css',
  'styles/pages/forum.css',
  'styles/pages/grades.css',
  'styles/pages/profile.css',
];

export function themeStylesheets(settings: ThemeSettings): string[] {
  const css = ['styles/tokens.css'];
  // The UGVLE teal lives in tokens.css; other accents are one small override file each.
  if (settings.accent !== 'ugvle') css.push(`styles/accent-${settings.accent}.css`);
  if (settings.theme === 'dark') css.push('styles/dark.css');
  if (settings.theme === 'system') css.push('styles/dark-system.css');
  if (settings.density === 'compact') css.push('styles/compact.css');
  css.push('styles/base.css', 'styles/shell.css', 'styles/layout.css', ...PAGE_STYLESHEETS);
  return css;
}
