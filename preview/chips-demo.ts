// Adds countdown chips to the course and assignment fixtures, as the content script does.
import { annotateActivity, annotateCourse } from '@/src/features/deadlines/chips';
import { sampleDashboard } from '@/src/features/dashboard/sample';

const now = Date.now();
const [first, second] = sampleDashboard(now).deadlines.slice(1, 3);
const deadlines = [
  { ...first!, url: 'https://ugvle.ucsc.cmb.ac.lk/mod/assign/view.php?id=13' },
  { ...second!, url: 'https://ugvle.ucsc.cmb.ac.lk/mod/quiz/view.php?id=14' },
];
if (document.body.id.startsWith('page-course-view')) annotateCourse(document, deadlines, now);
else annotateActivity(document, deadlines, now);
