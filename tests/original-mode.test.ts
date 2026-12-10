import { beforeEach, describe, expect, it } from 'vitest';
import {
  ACTIVE_CLASS,
  applyActive,
  isOriginalRequested,
  setOriginalRequested,
} from '@/src/original-mode';

const page = new URL('https://ugvle.ucsc.cmb.ac.lk/course/view.php?id=1');
const other = new URL('https://ugvle.ucsc.cmb.ac.lk/course/view.php?id=2');

describe('original mode', () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.className = '';
  });

  it('is off by default', () => {
    expect(isOriginalRequested(page)).toBe(false);
  });

  it('applies to one page only', () => {
    setOriginalRequested(page, true);
    expect(isOriginalRequested(page)).toBe(true);
    expect(isOriginalRequested(other)).toBe(false);
    setOriginalRequested(page, false);
    expect(isOriginalRequested(page)).toBe(false);
  });

  it('treats blocked storage as off', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(isOriginalRequested(page, blocked)).toBe(false);
  });

  it('toggles the class on <html>', () => {
    applyActive(true);
    expect(document.documentElement.classList.contains(ACTIVE_CLASS)).toBe(true);
    applyActive(false);
    expect(document.documentElement.classList.contains(ACTIVE_CLASS)).toBe(false);
  });
});
