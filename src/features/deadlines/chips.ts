import { SELECTORS, activityItem, cmidFromBody, cmidFromUrl } from '../../adapter/ugvle';
import type { Deadline } from '../../moodle/types';
import { countdown, formatDue, urgencyOf } from './urgency';

const CHIP_ATTR = 'data-vle-chip';

function chip(doc: Document, deadline: Deadline, now: number): HTMLElement {
  const due = deadline.timesort * 1000;
  const urgency = deadline.overdue ? 'overdue' : urgencyOf(due, now);
  const el = doc.createElement('span');
  el.setAttribute(CHIP_ATTR, '');
  el.className = `vle-chip vle-u-${urgency}`;
  el.textContent = countdown(due, now);
  el.title = `Due ${formatDue(due)}`;
  return el;
}

function byCmid(deadlines: Deadline[]): Map<number, Deadline> {
  const map = new Map<number, Deadline>();
  for (const d of deadlines) {
    const cmid = cmidFromUrl(d.url);
    // Keep the earliest event per activity (a quiz can have open and close events).
    if (cmid && (!map.has(cmid) || map.get(cmid)!.timesort > d.timesort)) map.set(cmid, d);
  }
  return map;
}

/** Adds "Due in 3 h" chips next to activities on a course page. Returns how many were added. */
export function annotateCourse(doc: Document, deadlines: Deadline[], now: number): number {
  doc.querySelectorAll(`[${CHIP_ATTR}]`).forEach((el) => el.remove());
  let added = 0;
  for (const [cmid, deadline] of byCmid(deadlines)) {
    const link = activityItem(doc, cmid)?.querySelector(SELECTORS.activityLink);
    if (!link?.parentElement) continue;
    link.parentElement.append(chip(doc, deadline, now));
    added++;
  }
  return added;
}

/** Adds the chip beside the dates on an assignment or quiz page. */
export function annotateActivity(doc: Document, deadlines: Deadline[], now: number): boolean {
  doc.querySelectorAll(`[${CHIP_ATTR}]`).forEach((el) => el.remove());
  const cmid = cmidFromBody(doc.body);
  const deadline = cmid ? byCmid(deadlines).get(cmid) : undefined;
  const dates = doc.querySelector(SELECTORS.activityDates);
  if (!deadline || !dates) return false;
  dates.prepend(chip(doc, deadline, now));
  return true;
}
