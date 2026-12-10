import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { transform } from 'lightningcss';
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
    // The sandboxed slide renderer is framed by the file viewer on UGVLE pages only.
    web_accessible_resources: [
      { resources: ['slides.html'], matches: ['https://ugvle.ucsc.cmb.ac.lk/*'] },
    ],
    action: {
      default_title: APP_SHORT_NAME,
    },
  },
  hooks: {
    // Theme stylesheets are copied from public/ as-is; minify them for the 40 KB budget.
    'build:done': async (wxt) => {
      const dir = join(wxt.config.outDir, 'styles');
      const files = await readdir(dir, { recursive: true });
      for (const file of files.filter((f) => f.endsWith('.css'))) {
        const path = join(dir, file);
        const { code } = transform({
          filename: file,
          code: await readFile(path),
          minify: true,
        });
        await writeFile(path, code);
      }
    },
  },
  vite: () => ({
    oxc: {
      jsx: { runtime: 'automatic', importSource: 'preact' },
    },
  }),
});
