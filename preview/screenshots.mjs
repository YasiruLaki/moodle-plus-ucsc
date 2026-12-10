// Renders every fixture page in light and dark through the preview gallery and saves PNGs
// to .output/preview/. CI uploads them on each pull request.
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const outDir = resolve(root, '.output/preview');
const pages = [
  'login',
  'home',
  'dashboard',
  'mycourses',
  'course',
  'assign',
  'calendar',
  'messages',
  'forum',
  'grades',
  'profile',
];
const themes = ['light', 'dark'];

const server = await createServer({
  configFile: resolve(root, 'preview/vite.config.ts'),
  server: { open: false, port: 5181, strictPort: false },
  logLevel: 'error',
});
await server.listen();
const base = server.resolvedUrls.local[0];

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await mkdir(outDir, { recursive: true });

try {
  for (const page of pages) {
    for (const theme of themes) {
      await tab.goto(`${base}preview/?page=${page}&theme=${theme}&width=1280px`);
      const frame = tab.frameLocator('#frame');
      await frame.locator('body').waitFor();
      await tab.waitForTimeout(250);
      // A Vite error overlay means a module failed to load: fail instead of saving it.
      if (await frame.locator('vite-error-overlay').count()) {
        throw new Error(`${page}-${theme}: module error in the preview, see npm run preview`);
      }
      const file = resolve(outDir, `${page}-${theme}.png`);
      await tab.locator('#frame').screenshot({ path: file });
      console.log(`✔ ${page}-${theme}.png`);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
