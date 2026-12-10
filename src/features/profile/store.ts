import { storage } from '#imports';
import { ORIGIN } from '../../adapter/ugvle';
import { nameFromProfile } from './name';

/** Names rarely change; check again weekly. */
export const NAME_FRESH_MS = 7 * 24 * 60 * 60 * 1000;

export const profileItem = storage.defineItem<{
  userId: string;
  name: string;
  savedAt: number;
} | null>('local:profile', { fallback: null });

/** Cached display name for this user, refreshed from the profile page when stale. */
export async function loadDisplayName(
  userId: string,
  onName: (name: string) => void,
  doFetch: typeof fetch = fetch,
) {
  const saved = await profileItem.getValue();
  const mine = saved?.userId === userId ? saved : null;
  if (mine) onName(mine.name);
  if (mine && Date.now() - mine.savedAt < NAME_FRESH_MS) return;
  try {
    const html = await (
      await doFetch(`${ORIGIN}/user/profile.php`, { credentials: 'same-origin' })
    ).text();
    const name = nameFromProfile(html);
    if (!name) return;
    await profileItem.setValue({ userId, name, savedAt: Date.now() });
    if (name !== mine?.name) onName(name);
  } catch {
    // The greeting falls back to "Welcome back".
  }
}
