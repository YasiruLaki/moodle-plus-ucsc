import { storage } from '#imports';
import type { Deadline } from '../../moodle/types';

export interface SavedDeadlines {
  savedAt: number;
  userId: string;
  items: Deadline[];
}

/**
 * The latest deadlines, shared by the page chips and the service worker's toolbar badge.
 * Written whenever any page fetches fresh deadlines.
 */
export const deadlinesItem = storage.defineItem<SavedDeadlines | null>('local:deadlines', {
  fallback: null,
});

export async function saveDeadlines(items: Deadline[], userId: string, now = Date.now()) {
  await deadlinesItem.setValue({ savedAt: now, userId, items });
}
