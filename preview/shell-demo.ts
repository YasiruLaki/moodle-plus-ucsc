// Adds the sidebar and course header stats, as the early and page scripts do.
import { mountCourseStats } from '@/src/features/course/stats';
import { toSidebarCourses } from '@/src/features/courses/sidebar-courses';
import { sampleDashboard } from '@/src/features/dashboard/sample';
import { SIDEBAR_CLASS } from '@/src/ui/layout';
import { mountNavSearch } from '@/src/ui/navsearch';
import { buildSidebar, fillSidebarCourses } from '@/src/ui/sidebar';

const paths: Record<string, string> = {
  'page-site-index': '/',
  'page-my-index': document.body.classList.contains('pagelayout-mycourses')
    ? '/my/courses.php'
    : '/my/',
  'page-calendar-view': '/calendar/view.php',
  'page-message-index': '/message/index.php',
  'page-grade-report-overview-index': '/grade/report/overview/index.php',
  'page-user-profile': '/user/profile.php',
  'page-course-view-topics': '/course/view.php?id=100',
};
const url = new URL(
  paths[document.body.id] ?? '/mod/assign/view.php',
  'https://ugvle.ucsc.cmb.ac.lk',
);
if (!document.body.classList.contains('pagelayout-login')) {
  document.documentElement.classList.add(SIDEBAR_CLASS);
  const aside = buildSidebar(document, url);
  fillSidebarCourses(aside, toSidebarCourses(sampleDashboard(Date.now()).courses), url);
}
if (document.body.id.startsWith('page-course-view')) mountCourseStats(document);
mountNavSearch(document);
