import { ORIGIN } from '../adapter/ugvle';
import { ICONS, type IconName } from './icons';

export const SIDEBAR_ID = 'vle-sidebar';

interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  /** Path prefixes that make this item the current one. */
  match: RegExp;
}

export const NAV: NavItem[] = [
  { label: 'Home', href: `${ORIGIN}/`, icon: 'home', match: /^\/(index\.php)?$/ },
  { label: 'Dashboard', href: `${ORIGIN}/my/`, icon: 'dashboard', match: /^\/my\/(index\.php)?$/ },
  {
    label: 'My courses',
    href: `${ORIGIN}/my/courses.php`,
    icon: 'courses',
    match: /^\/(my\/courses\.php|course\/)/,
  },
  {
    label: 'Calendar',
    href: `${ORIGIN}/calendar/view.php?view=month`,
    icon: 'calendar',
    match: /^\/calendar\//,
  },
  {
    label: 'Messages',
    href: `${ORIGIN}/message/index.php`,
    icon: 'messages',
    match: /^\/message\/index\.php/,
  },
  {
    label: 'Notifications',
    href: `${ORIGIN}/message/output/popup/notifications.php`,
    icon: 'bell',
    match: /^\/message\/output\//,
  },
  {
    label: 'Grades',
    href: `${ORIGIN}/grade/report/overview/index.php`,
    icon: 'grades',
    match: /^\/grade\//,
  },
  {
    label: 'Profile',
    href: `${ORIGIN}/user/profile.php`,
    icon: 'profile',
    match: /^\/user\/(profile|preferences|edit)/,
  },
];

export interface SidebarCourse {
  id: number;
  shortname: string;
  fullname: string;
  starred: boolean;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function item(href: string, label: string, icon: string, current: boolean, title = label): string {
  return `<a class="vle-nav-item${current ? ' is-current' : ''}" href="${href}" title="${escape(title)}"${
    current ? ' aria-current="page"' : ''
  }>${icon}<span>${escape(label)}</span></a>`;
}

/**
 * Builds the sidebar. Called at document_start, before <body> exists, so the element is
 * appended to <html>: it is fixed-position, and CSS reserves its width, so it is on screen
 * in the first painted frame.
 */
export function buildSidebar(doc: Document, url: URL): HTMLElement {
  doc.getElementById(SIDEBAR_ID)?.remove();
  const aside = doc.createElement('nav');
  aside.id = SIDEBAR_ID;
  // Hidden unless theme CSS shows it, so View original and the kill switch hide it too. Not the
  // hidden attribute: Bootstrap's [hidden] { display: none !important } would always win.
  aside.style.display = 'none';
  aside.setAttribute('aria-label', 'VLE navigation');
  const courseId = url.pathname === '/course/view.php' ? url.searchParams.get('id') : null;
  aside.innerHTML = `<div class="vle-nav-group">${NAV.map((n) =>
    item(n.href, n.label, ICONS[n.icon], !courseId && n.match.test(url.pathname)),
  ).join(
    '',
  )}</div><div class="vle-nav-courses" hidden><p class="vle-nav-heading">Courses</p><div class="vle-nav-group" data-courses></div></div>`;
  doc.documentElement.append(aside);
  return aside;
}

/** Fills the course list once cached courses are read (starred first). */
export function fillSidebarCourses(aside: HTMLElement, courses: SidebarCourse[], url: URL) {
  const list = aside.querySelector<HTMLElement>('[data-courses]');
  const section = aside.querySelector<HTMLElement>('.vle-nav-courses');
  if (!list || !section || courses.length === 0) return;
  const current = url.pathname === '/course/view.php' ? Number(url.searchParams.get('id')) : null;
  const sorted = [...courses]
    .sort((a, b) => Number(b.starred) - Number(a.starred) || a.shortname.localeCompare(b.shortname))
    .slice(0, 12);
  list.innerHTML = sorted
    .map((c) =>
      item(
        `${ORIGIN}/course/view.php?id=${c.id}`,
        c.shortname || c.fullname,
        c.starred ? ICONS.star : ICONS.book,
        c.id === current,
        c.fullname,
      ),
    )
    .join('');
  section.hidden = false;
}
