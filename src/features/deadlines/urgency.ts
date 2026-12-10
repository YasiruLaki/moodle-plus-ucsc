/** Deadline urgency and countdown text, shared by the dashboard, badges and the toolbar. */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const DISPLAY_TIME_ZONE = 'Asia/Colombo';

/** red: overdue or under 3 h · amber: under 24 h · soon: under 7 days · later. */
export type Urgency = 'overdue' | 'red' | 'amber' | 'soon' | 'later';

export function urgencyOf(dueMs: number, nowMs: number): Urgency {
  const left = dueMs - nowMs;
  if (left < 0) return 'overdue';
  if (left < 3 * HOUR) return 'red';
  if (left < DAY) return 'amber';
  if (left < 7 * DAY) return 'soon';
  return 'later';
}

function span(ms: number): string {
  if (ms < HOUR) return `${Math.max(1, Math.round(ms / MINUTE))} min`;
  if (ms < DAY) return `${Math.round(ms / HOUR)} h`;
  return `${Math.round(ms / DAY)} d`;
}

/** "Due in 3 h", "Due in 2 d", "Overdue by 1 h". */
export function countdown(dueMs: number, nowMs: number): string {
  const left = dueMs - nowMs;
  return left < 0 ? `Overdue by ${span(-left)}` : `Due in ${span(left)}`;
}

/** "Fri 12 Dec, 11:59 PM" in Sri Lankan time. */
export function formatDue(dueMs: number, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: DISPLAY_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(dueMs);
}

/** Items due within the window, counting from now (overdue items excluded). */
export function dueWithin<T extends { timesort: number }>(
  items: T[],
  nowMs: number,
  windowMs: number,
): T[] {
  return items.filter((item) => {
    const left = item.timesort * 1000 - nowMs;
    return left >= 0 && left <= windowMs;
  });
}

export const HOURS_48 = 48 * HOUR;
export { DAY, HOUR };
