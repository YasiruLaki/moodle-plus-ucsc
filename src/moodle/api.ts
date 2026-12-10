import type { MoodleClient } from './client';
import { parseCourses, parseDeadlines, type Course, type Deadline } from './types';

const DAY = 86_400;

/** Action events (deadlines) from yesterday to 60 days ahead. */
export async function fetchDeadlines(client: MoodleClient, now = Date.now()): Promise<Deadline[]> {
  const nowSec = Math.floor(now / 1000);
  const data = await client.call('core_calendar_get_action_events_by_timesort', {
    limitnum: 50,
    timesortfrom: nowSec - DAY,
    timesortto: nowSec + 60 * DAY,
    limittononsuspendedevents: true,
  });
  return parseDeadlines(data);
}

/** All enrolled courses, sorted by name. */
export async function fetchCourses(client: MoodleClient): Promise<Course[]> {
  const data = await client.call('core_course_get_enrolled_courses_by_timeline_classification', {
    offset: 0,
    limit: 0,
    classification: 'all',
    sort: 'fullname',
  });
  return parseCourses(data);
}

export interface DashboardData {
  deadlines: Deadline[];
  courses: Course[];
}

/** Everything the dashboard needs, in one batched round trip. */
export async function fetchDashboard(
  client: MoodleClient,
  now = Date.now(),
): Promise<DashboardData> {
  const [deadlines, courses] = await Promise.all([
    fetchDeadlines(client, now),
    fetchCourses(client),
  ]);
  return { deadlines, courses };
}
