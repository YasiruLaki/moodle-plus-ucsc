import type { DashboardData } from '../../moodle/api';
import type { Course, Deadline } from '../../moodle/types';

const HOUR = 3_600_000;
const pattern = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80"><rect width="240" height="80" fill="hsl(${hue} 70% 55%)"/><circle cx="200" cy="10" r="60" fill="hsl(${hue} 80% 70%)"/><circle cx="40" cy="90" r="50" fill="hsl(${hue} 60% 45%)"/></svg>`,
  )}`;

const COURSES: [string, string, number, number | null, boolean][] = [
  ['SCS2201', 'Data Structures and Algorithms III', 210, 62, true],
  ['SCS2202', 'Group Project I', 150, 35, false],
  ['SCS2203', 'Software Engineering II', 20, 80, false],
  ['SCS2204', 'Functional Programming', 280, null, false],
  ['SCS2205', 'Computer Networks I', 330, 12, false],
];

/** Made-up data for the preview gallery and tests, with deadlines relative to `now`. */
export function sampleDashboard(now: number): DashboardData {
  const courses: Course[] = COURSES.map(([shortname, fullname, hue, progress, isfavourite], i) => ({
    id: 100 + i,
    shortname,
    fullname,
    viewurl: `https://ugvle.ucsc.cmb.ac.lk/course/view.php?id=${100 + i}`,
    courseimage: pattern(hue),
    progress,
    isfavourite,
    hidden: false,
    startdate: Math.floor((now - 60 * 24 * HOUR) / 1000),
    enddate: 0,
  }));
  const due: [number, string, number, string, string][] = [
    [-5, 'Lab sheet 4', 4, 'assign', 'Add submission'],
    [2, 'Assignment 2: Graph algorithms', 0, 'assign', 'Add submission'],
    [20, 'Weekly quiz 6', 3, 'quiz', 'Attempt quiz'],
    [70, 'Sprint 2 report', 1, 'assign', 'Add submission'],
    [150, 'Case study draft', 2, 'assign', 'Add submission'],
    [400, 'Project proposal', 1, 'assign', 'Add submission'],
  ];
  const deadlines: Deadline[] = due.map(([hours, activityname, c, modulename, actionName], i) => {
    const course = courses[c]!;
    return {
      id: i + 1,
      name: `${activityname} is due`,
      activityname,
      modulename,
      instance: 10 + i,
      eventtype: modulename === 'quiz' ? 'close' : 'due',
      timesort: Math.floor((now + hours * HOUR) / 1000),
      url: `https://ugvle.ucsc.cmb.ac.lk/mod/${modulename}/view.php?id=${200 + i}`,
      overdue: hours < 0,
      actionName,
      actionable: true,
      course: { id: course.id, fullname: course.fullname, shortname: course.shortname },
    };
  });
  return { deadlines, courses };
}
