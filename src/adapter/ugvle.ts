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
