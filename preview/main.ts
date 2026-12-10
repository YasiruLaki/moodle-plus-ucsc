import { ACCENTS, PAGES, renderPage, type PageName, type PreviewState } from './pages';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const frame = $<HTMLIFrameElement>('frame');
const controls = {
  page: $<HTMLSelectElement>('page'),
  theme: $<HTMLSelectElement>('theme'),
  density: $<HTMLSelectElement>('density'),
  accent: $<HTMLSelectElement>('accent'),
  width: $<HTMLSelectElement>('width'),
  original: $<HTMLInputElement>('original'),
};

for (const [value, label] of Object.entries(PAGES)) controls.page.add(new Option(label, value));
for (const accent of ACCENTS) controls.accent.add(new Option(accent, accent));

// The URL holds the state, so a preview can be bookmarked or shared.
const params = new URLSearchParams(location.search);
for (const [key, el] of Object.entries(controls)) {
  const value = params.get(key);
  if (value === null) continue;
  if (el instanceof HTMLInputElement) el.checked = value === '1';
  else el.value = value;
}

async function update() {
  const state: PreviewState = {
    page: controls.page.value as PageName,
    theme: controls.theme.value as PreviewState['theme'],
    density: controls.density.value as PreviewState['density'],
    accent: controls.accent.value as PreviewState['accent'],
    original: controls.original.checked,
  };
  frame.style.width = controls.width.value;
  frame.srcdoc = await renderPage(state);

  const next = new URLSearchParams({
    ...Object.fromEntries(
      Object.entries(state).map(([k, v]) => [k, String(v === true ? 1 : v === false ? 0 : v)]),
    ),
    width: controls.width.value,
  });
  history.replaceState(null, '', `?${next}`);
}

for (const el of Object.values(controls)) el.addEventListener('change', () => void update());
void update();
