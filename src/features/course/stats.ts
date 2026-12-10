import { SELECTORS } from '../../adapter/ugvle';
import { ICONS, type IconName } from '../../ui/icons';

export interface CourseStats {
  sections: number;
  activities: number;
  assignments: number;
  quizzes: number;
  resources: number;
}

const RESOURCE_TYPES = ['resource', 'url', 'page', 'folder', 'book'];

export function courseStats(doc: Document): CourseStats {
  const activities = [...doc.querySelectorAll(SELECTORS.activity)];
  const of = (...mods: string[]) =>
    activities.filter((a) => mods.some((m) => a.classList.contains(`modtype_${m}`))).length;
  return {
    sections: doc.querySelectorAll(`${SELECTORS.courseSections}:not([data-number="0"])`).length,
    activities: activities.length,
    assignments: of('assign'),
    quizzes: of('quiz'),
    resources: of(...RESOURCE_TYPES),
  };
}

/**
 * Adds stat tiles to the course header. CSS already reserves their space on course pages,
 * so adding them at document_idle moves nothing.
 */
export function mountCourseStats(doc: Document): HTMLElement | null {
  const header = doc.querySelector(SELECTORS.pageHeader);
  if (!header) return null;
  header.querySelector('.vle-course-stats')?.remove();
  const stats = courseStats(doc);
  const tiles: [IconName, string, number][] = [
    ['layers', 'Sections', stats.sections],
    ['play', 'Activities', stats.activities],
    ['assign', 'Assignments', stats.assignments],
    ['quiz', 'Quizzes', stats.quizzes],
    ['file', 'Resources', stats.resources],
  ];
  const el = doc.createElement('div');
  el.className = 'vle-course-stats';
  el.innerHTML = tiles
    .map(
      ([icon, label, n]) =>
        `<div class="vle-stat"><span class="vle-stat-icon vle-stat-${icon}">${ICONS[icon]}</span><span><small>${label}</small><strong>${String(n).padStart(2, '0')}</strong></span></div>`,
    )
    .join('');
  header.append(el);
  return el;
}
