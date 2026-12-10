import type { Deadline } from '../../moodle/types';
import { HOURS_48, dueWithin, urgencyOf } from './urgency';

export interface BadgeState {
  text: string;
  color: string;
  title: string;
}

const COLORS = { red: '#c4271f', amber: '#b26a00', calm: '#2459e0' };

/** Toolbar badge: how many items are due in the next 48 hours, coloured by the nearest. */
export function badgeFor(deadlines: Deadline[], now: number): BadgeState {
  const soon = dueWithin(deadlines, now, HOURS_48);
  if (soon.length === 0) return { text: '', color: COLORS.calm, title: 'VLE: nothing due in 48 h' };
  const nearest = Math.min(...soon.map((d) => d.timesort * 1000));
  const urgency = urgencyOf(nearest, now);
  const color = urgency === 'red' ? COLORS.red : urgency === 'amber' ? COLORS.amber : COLORS.calm;
  const title = `VLE: ${soon.length} due in the next 48 h`;
  return { text: String(soon.length), color, title };
}
