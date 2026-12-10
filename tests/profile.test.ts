import { describe, expect, it } from 'vitest';
import { displayName, initialsOf, nameFromProfile } from '@/src/features/profile/name';

describe('displayName', () => {
  it.each([
    ['I.K.Y.L. SAMARASEKARA', 'I.K.Y.L. Samarasekara'],
    ['RODRIGO U.H.N. .', 'Rodrigo U.H.N. .'],
    ['Sample Student', 'Sample Student'],
    ['  A   B  ', 'A B'],
  ])('%s → %s', (raw, name) => {
    expect(displayName(raw)).toBe(name);
  });
});

describe('nameFromProfile', () => {
  it('reads the profile heading', () => {
    const html =
      '<header id="page-header"><div class="page-header-headings"><h1 class="h2">T.N. MADHUBHASHINI</h1></div></header>';
    expect(nameFromProfile(html)).toBe('T.N. Madhubhashini');
    expect(nameFromProfile('<p>no heading</p>')).toBeNull();
  });
});

describe('initialsOf', () => {
  it('uses the first and last word', () => {
    expect(initialsOf('I.K.Y.L. Samarasekara')).toBe('IS');
    expect(initialsOf('Madonna')).toBe('M');
  });
});
