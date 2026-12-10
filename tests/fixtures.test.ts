import { describe, expect, it } from 'vitest';
import { loadFixture } from './fixtures';

describe('fixtures', () => {
  it.each([
    ['dashboard', 'page-my-index'],
    ['course', 'page-course-view-topics'],
    ['assign', 'page-mod-assign-view'],
    ['quiz-attempt', 'page-mod-quiz-attempt'],
    ['calendar-export', 'page-calendar-export'],
  ])('%s has body id %s', (name, id) => {
    expect(loadFixture(name).body.id).toBe(id);
  });
});
