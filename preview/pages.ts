import bootstrap from 'bootstrap/dist/css/bootstrap.min.css?url';
import { ACCENTS, themeStylesheets, type ThemeSettings } from '@/src/theme';
import shim from './moodle-shim.css?url';

/** Fixture pages shown in the gallery, keyed by file name in fixtures/. */
export const PAGES = {
  login: 'Login',
  home: 'Site home',
  dashboard: 'Dashboard',
  mycourses: 'My courses',
  course: 'Course',
  assign: 'Assignment (not submitted)',
  'assign-submitted': 'Assignment (submitted)',
  calendar: 'Calendar',
  'calendar-export': 'Calendar export',
  messages: 'Messages',
  forum: 'Forum',
  grades: 'Grades',
  profile: 'Profile',
} as const;

export type PageName = keyof typeof PAGES;

export interface PreviewState extends ThemeSettings {
  page: PageName;
  original: boolean;
}

export { ACCENTS };

/**
 * Builds the page exactly as the extension would see it: fixture HTML, theme stylesheets in
 * the registered order, and the vle-on class from the early script.
 */
export async function renderPage(state: PreviewState): Promise<string> {
  const html = await fetch(`/fixtures/${state.page}.html`).then((r) => r.text());
  // Stock UGVLE first (Bootstrap 4 + Boost shim), then the theme, as in the real page.
  const links = [bootstrap, shim, ...themeStylesheets(state).map((href) => `/${href}`)]
    .map((href) => `<link rel="stylesheet" href="${href}">`)
    .join('');
  // Pages with extension UI get the same module the content script mounts.
  const demo = { dashboard: 'dashboard-demo', course: 'chips-demo', assign: 'chips-demo' }[
    state.page as string
  ];
  const extra = state.page === 'course' ? ['files-demo'] : [];
  const scripts = state.original
    ? []
    : ['shell-demo', ...(demo ? [demo] : []), ...extra].map(
        (name) => `<script type="module" src="/preview/${name}.ts"></script>`,
      );
  const script = scripts.join('');
  return html
    .replace('<html', state.original ? '<html' : '<html data-preview class="vle-on"')
    .replace('</head>', `${links}</head>`)
    .replace('</body>', `${script}</body>`);
}
