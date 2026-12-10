import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Loads a saved UGVLE page into the test document. */
export function loadFixture(name: string): Document {
  const html = readFileSync(resolve(__dirname, '../fixtures', `${name}.html`), 'utf8');
  return new DOMParser().parseFromString(html, 'text/html');
}
