import { describe, expect, it } from 'vitest';
import { ORIGIN, isExamPage } from '@/src/adapter/ugvle';

const url = (path: string) => new URL(path, ORIGIN);
const chrome = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/140.0 Safari/537.36';

describe('isExamPage', () => {
  it.each([
    '/mod/quiz/attempt.php?attempt=1&cmid=2',
    '/mod/quiz/summary.php?attempt=1',
    '/mod/quiz/startattempt.php',
    '/mod/quiz/processattempt.php',
  ])('is on for %s', (path) => {
    expect(isExamPage(url(path), chrome)).toBe(true);
  });

  it.each([
    '/my/',
    '/mod/quiz/view.php?id=14',
    '/mod/quiz/review.php?attempt=1',
    '/course/view.php?id=1',
  ])('is off for %s', (path) => {
    expect(isExamPage(url(path), chrome)).toBe(false);
  });

  it('is on inside Safe Exam Browser on any page', () => {
    expect(isExamPage(url('/my/'), `${chrome} SEB/3.5`)).toBe(true);
  });
});
