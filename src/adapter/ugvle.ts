/**
 * Every UGVLE-specific URL and selector lives in this file. When UGVLE updates Moodle and
 * something moves, the fix belongs here.
 */

export const ORIGIN = 'https://ugvle.ucsc.cmb.ac.lk';

/** Match patterns for every page the extension may touch. */
export const MATCHES = [`${ORIGIN}/*`];

/**
 * Exam-safe mode: pages where the extension must not run at all, so it never touches
 * answers or timers.
 */
export const EXAM_EXCLUDES = [
  `${ORIGIN}/mod/quiz/startattempt.php*`,
  `${ORIGIN}/mod/quiz/attempt.php*`,
  `${ORIGIN}/mod/quiz/summary.php*`,
  `${ORIGIN}/mod/quiz/processattempt.php*`,
];

const EXAM_PATHS = /^\/mod\/quiz\/(startattempt|attempt|summary|processattempt)\.php$/;

/** True on quiz attempt pages and inside Safe Exam Browser. */
export function isExamPage(url: URL, userAgent: string): boolean {
  return EXAM_PATHS.test(url.pathname) || /\bSEB\b/.test(userAgent);
}

export const AJAX_PATH = '/lib/ajax/service.php';

export type PageType =
  | 'dashboard'
  | 'mycourses'
  | 'course'
  | 'assign'
  | 'quiz'
  | 'forum'
  | 'calendar'
  | 'grades'
  | 'other';

/** Identifies the page from Moodle's body id and layout class (Dashboard and My courses share an id). */
export function detectPage(body: HTMLElement): PageType {
  const id = body.id;
  if (id === 'page-my-index') {
    return body.classList.contains('pagelayout-mycourses') ? 'mycourses' : 'dashboard';
  }
  if (id.startsWith('page-course-view-')) return 'course';
  if (id.startsWith('page-mod-assign-')) return 'assign';
  if (id.startsWith('page-mod-quiz-')) return 'quiz';
  if (id.startsWith('page-mod-forum-')) return 'forum';
  if (id.startsWith('page-calendar-')) return 'calendar';
  if (id.startsWith('page-grade-report-')) return 'grades';
  return 'other';
}

/** Selectors the extension relies on, per page. */
export const SELECTORS = {
  regionMain: '#region-main',
  pageHeader: '#page-header',
  dashboardBlocks: '#block-region-content',
  timelineBlock: 'section[data-block="timeline"]',
  courseSections: 'li.course-section[data-for="section"]',
  activity: 'li.activity[data-for="cmitem"]',
  activityLink: 'a.aalink',
  activityName: '.instancename',
  activityDates: '[data-region="activity-dates"]',
  submissionStatus: '.submissionstatustable',
  sesskeyInput: 'input[name="sesskey"]',
  logoutLink: 'a[href*="/login/logout.php?sesskey="]',
} as const;

/**
 * What each restyled page needs. If any are missing (for example after a Moodle update), the
 * page falls back to stock UGVLE instead of showing a half-broken layout.
 */
export const REQUIRED: Partial<Record<PageType, (keyof typeof SELECTORS)[]>> = {
  dashboard: ['regionMain', 'dashboardBlocks'],
  course: ['regionMain', 'courseSections'],
  assign: ['regionMain', 'activityDates'],
};

export function missingSelectors(doc: Document, page: PageType): string[] {
  return (REQUIRED[page] ?? [])
    .map((key) => SELECTORS[key])
    .filter((selector) => !doc.querySelector(selector));
}

/** Fallback when the main-world bridge is unavailable: Moodle repeats the sesskey in the DOM. */
export function findSesskeyInDom(doc: Document): string | null {
  const input = doc.querySelector<HTMLInputElement>(SELECTORS.sesskeyInput);
  if (input?.value) return input.value;
  const href = doc.querySelector<HTMLAnchorElement>(SELECTORS.logoutLink)?.href;
  return href ? new URL(href).searchParams.get('sesskey') : null;
}

/** Dashboard URLs; the dashboard module is registered only for these. */
export const DASHBOARD_MATCHES = [`${ORIGIN}/my/`, `${ORIGIN}/my/?*`, `${ORIGIN}/my/index.php*`];

/** Moodle's notification popover carries the logged-in user's id. */
export function currentUserId(doc: Document): string | null {
  return doc.querySelector<HTMLElement>('.popover-region[data-userid]')?.dataset.userid ?? null;
}

/** Pages that get countdown chips: course pages and the activities that have deadlines. */
export const CHIP_MATCHES = [
  `${ORIGIN}/course/view.php*`,
  `${ORIGIN}/mod/assign/view.php*`,
  `${ORIGIN}/mod/quiz/view.php*`,
];

/** Moodle puts the course-module id on <body> as cmid-<id> on activity pages. */
export function cmidFromBody(body: HTMLElement): number | null {
  const match = /\bcmid-(\d+)\b/.exec(body.className);
  return match ? Number(match[1]) : null;
}

export function activityItem(doc: Document, cmid: number): Element | null {
  return doc.querySelector(`${SELECTORS.activity}[data-id="${cmid}"]`);
}

/** Course-module id from an activity URL such as /mod/assign/view.php?id=13. */
export function cmidFromUrl(url: string): number | null {
  try {
    const id = Number(new URL(url).searchParams.get('id'));
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}
