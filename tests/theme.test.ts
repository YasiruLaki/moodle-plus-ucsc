import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACCENTS, DEFAULT_THEME, themeStylesheets } from '@/src/theme';

const publicDir = resolve(__dirname, '../public');
const read = (file: string) => readFileSync(resolve(publicDir, file), 'utf8');
const declarations = (css: string) =>
  [...css.matchAll(/(--vle-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => `${name}: ${value}`);

describe('themeStylesheets', () => {
  it('starts with tokens and ends with base and page styles', () => {
    const css = themeStylesheets(DEFAULT_THEME);
    expect(css[0]).toBe('styles/tokens.css');
    expect(css.indexOf('styles/base.css')).toBeGreaterThan(css.indexOf('styles/dark-system.css'));
  });

  it('adds only the files the settings call for', () => {
    expect(
      themeStylesheets({ theme: 'light', density: 'comfortable', accent: 'blue' }),
    ).not.toEqual(
      expect.arrayContaining(['styles/dark.css', 'styles/dark-system.css', 'styles/compact.css']),
    );
    expect(themeStylesheets({ theme: 'dark', density: 'compact', accent: 'teal' })).toEqual(
      expect.arrayContaining(['styles/dark.css', 'styles/compact.css', 'styles/accent-teal.css']),
    );
  });

  it('points at files that exist', () => {
    for (const accent of ACCENTS) {
      for (const theme of ['light', 'dark', 'system'] as const) {
        for (const file of themeStylesheets({ theme, density: 'compact', accent })) {
          expect(existsSync(resolve(publicDir, file)), file).toBe(true);
        }
      }
    }
  });
});

describe('theme CSS', () => {
  it('keeps dark-system.css in sync with dark.css', () => {
    expect(declarations(read('styles/dark-system.css'))).toEqual(
      declarations(read('styles/dark.css')),
    );
  });

  it('scopes every rule under html.vle-on', () => {
    for (const file of themeStylesheets({ theme: 'dark', density: 'compact', accent: 'teal' })) {
      const selectors = read(file)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '')
        .replace(/@media[^{]+\{/g, '')
        .match(/[^{}]+(?=\{)/g)!
        .flatMap((group) => group.split(','))
        .map((s) => s.trim())
        .filter(Boolean);
      for (const selector of selectors) expect(selector, file).toMatch(/^html\.vle-on\b/);
    }
  });

  it('never restyles the navbar background, which carries the UCSC logo', () => {
    const css = read('styles/base.css').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      const targetsNavbar = selectors!
        .split(',')
        .some((s) => /(^|\s)(nav)?\.navbar$/.test(s.replace(/:not\([^)]*\)/g, '').trim()));
      if (targetsNavbar) expect(body).not.toMatch(/background/);
    }
  });
});

describe('base.css', () => {
  it('does not force a colour on bare elements that carry Bootstrap colour utilities', () => {
    // e.g. <small class="text-danger">Overdue</small> must stay red.
    const css = read('styles/base.css').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      if (!/color:[^;]*!important/.test(body!)) continue;
      for (const selector of selectors!.split(',')) {
        expect(selector.trim(), 'element selector with !important colour').not.toMatch(
          /^html\.vle-on (small|span|strong|em|p|div)$/,
        );
      }
    }
  });
});
