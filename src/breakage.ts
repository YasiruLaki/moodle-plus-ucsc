import { storage } from '#imports';
import type { PageType } from './adapter/ugvle';

export interface DegradedPage {
  missing: string[];
  at: number;
}

/** Pages that fell back to stock UGVLE because selectors were missing; shown in the popup. */
export const degradedItem = storage.defineItem<Partial<Record<PageType, DegradedPage>>>(
  'local:degraded',
  { fallback: {} },
);

export async function reportPageHealth(page: PageType, missing: string[], now = Date.now()) {
  const current = await degradedItem.getValue();
  if (missing.length === 0 && !current[page]) return;
  const next = { ...current };
  if (missing.length) next[page] = { missing, at: now };
  else delete next[page];
  await degradedItem.setValue(next);
}
