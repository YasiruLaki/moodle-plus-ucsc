import { defineConfig } from 'wxt';
import { APP_NAME, APP_SHORT_NAME } from './src/brand';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/auto-icons'],
  autoIcons: {
    baseIconPath: 'assets/icon.svg',
  },
  manifest: {
    name: APP_NAME,
    short_name: APP_SHORT_NAME,
    description:
      'A faster, deadline-first UGVLE with dark mode and reminders. Unofficial; works with Moodle.',
    permissions: ['storage', 'alarms', 'scripting'],
    host_permissions: ['https://ugvle.ucsc.cmb.ac.lk/*'],
    action: {
      default_title: APP_SHORT_NAME,
    },
  },
  vite: () => ({
    oxc: {
      jsx: { runtime: 'automatic', importSource: 'preact' },
    },
  }),
});
