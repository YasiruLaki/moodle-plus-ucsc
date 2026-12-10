import { describe, expect, it } from 'vitest';
import { detectPage, findSesskeyInDom, missingSelectors } from '@/src/adapter/ugvle';
import { loadFixture } from './fixtures';

describe('detectPage', () => {
  it.each([
    ['dashboard', 'dashboard'],
    ['course', 'course'],
    ['assign', 'assign'],
    ['quiz-attempt', 'quiz'],
    ['calendar-export', 'calendar'],
  ])('%s fixture is %s', (fixture, page) => {
    expect(detectPage(loadFixture(fixture).body)).toBe(page);
  });

  it('tells My courses apart from the dashboard', () => {
    const body = loadFixture('dashboard').body;
    body.classList.replace('pagelayout-mydashboard', 'pagelayout-mycourses');
    expect(detectPage(body)).toBe('mycourses');
  });
});

describe('missingSelectors', () => {
  it.each(['dashboard', 'course', 'assign'] as const)(
    'finds everything on the %s fixture',
    (name) => {
      const doc = loadFixture(name);
      expect(missingSelectors(doc, detectPage(doc.body))).toEqual([]);
    },
  );

  it('reports what a Moodle update removed', () => {
    const doc = loadFixture('course');
    doc.querySelectorAll('li.course-section').forEach((el) => el.remove());
    expect(missingSelectors(doc, 'course')).toEqual(['li.course-section[data-for="section"]']);
  });

  it('has nothing to check on pages it does not restyle', () => {
    expect(missingSelectors(loadFixture('calendar-export'), 'calendar')).toEqual([]);
  });
});

describe('findSesskeyInDom', () => {
  it('reads the hidden form field', () => {
    expect(findSesskeyInDom(loadFixture('calendar-export'))).toBe('SESSKEY');
  });

  it('reads the logout link', () => {
    const doc = loadFixture('dashboard');
    doc.body.insertAdjacentHTML(
      'beforeend',
      '<a href="https://ugvle.ucsc.cmb.ac.lk/login/logout.php?sesskey=XYZ">Log out</a>',
    );
    expect(findSesskeyInDom(doc)).toBe('XYZ');
  });

  it('returns null when absent', () => {
    expect(findSesskeyInDom(loadFixture('course'))).toBeNull();
  });
});
