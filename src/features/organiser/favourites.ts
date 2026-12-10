import type { MoodleClient } from '../../moodle/client';

/** Stars or unstars a course in Moodle itself, so it matches My courses everywhere. */
export async function setFavourite(client: MoodleClient, courseId: number, favourite: boolean) {
  await client.call('core_course_set_favourite_courses', {
    courses: [{ id: courseId, favourite }],
  });
}
