/** The student's display name for the dashboard greeting. Pure helpers; storage lives in store.ts. */

/** "I.K.Y.L. SAMARASEKARA" → "I.K.Y.L. Samarasekara"; initials and mixed case are kept. */
export function displayName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => (/^[A-Z]{2,}$/.test(word) ? word[0] + word.slice(1).toLowerCase() : word))
    .join(' ');
}

/** Reads the name from the profile page heading. */
export function nameFromProfile(html: string): string | null {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const heading = doc.querySelector('.page-header-headings h1, #page-header h1');
  const text = heading?.textContent?.trim();
  return text ? displayName(text) : null;
}

export function initialsOf(name: string): string {
  const words = name.split(' ').filter(Boolean);
  const last = words.at(-1) ?? '';
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? last[0] : '')).toUpperCase();
}
