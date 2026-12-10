/**
 * The parts of Moodle responses the extension uses, with small hand-written validators.
 * A failed check throws, so a changed API surfaces as an error instead of a broken UI.
 */

export interface Course {
  id: number;
  fullname: string;
  shortname: string;
  viewurl: string;
  courseimage: string | null;
  progress: number | null;
  isfavourite: boolean;
  hidden: boolean;
  startdate: number;
  enddate: number;
}

export interface Deadline {
  id: number;
  name: string;
  activityname: string;
  /** Moodle module, such as "assign" or "quiz". */
  modulename: string;
  /** Activity instance id. */
  instance: number;
  eventtype: string;
  /** Due time in Unix seconds. */
  timesort: number;
  url: string;
  overdue: boolean;
  /** Label of Moodle's suggested action, such as "Add submission". */
  actionName: string | null;
  actionable: boolean;
  course: { id: number; fullname: string; shortname: string };
}

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null;

function field<T>(obj: Json, key: string, check: (v: unknown) => v is T, where: string): T {
  const value = obj[key];
  if (!check(value)) throw new TypeError(`Unexpected ${where}.${key}: ${typeof value}`);
  return value;
}

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';

function parseCourse(raw: unknown, where = 'course'): Course {
  if (!isObject(raw)) throw new TypeError(`Unexpected ${where}`);
  return {
    id: field(raw, 'id', isNumber, where),
    fullname: field(raw, 'fullname', isString, where),
    shortname: field(raw, 'shortname', isString, where),
    viewurl: field(raw, 'viewurl', isString, where),
    courseimage: isString(raw.courseimage) ? raw.courseimage : null,
    progress: isNumber(raw.progress) ? raw.progress : null,
    isfavourite: raw.isfavourite === true,
    hidden: raw.hidden === true,
    startdate: isNumber(raw.startdate) ? raw.startdate : 0,
    enddate: isNumber(raw.enddate) ? raw.enddate : 0,
  };
}

/** core_course_get_enrolled_courses_by_timeline_classification */
export function parseCourses(data: unknown): Course[] {
  if (!isObject(data) || !Array.isArray(data.courses)) throw new TypeError('Unexpected courses');
  return data.courses.map((c) => parseCourse(c));
}

/** core_calendar_get_action_events_by_timesort */
export function parseDeadlines(data: unknown): Deadline[] {
  if (!isObject(data) || !Array.isArray(data.events)) throw new TypeError('Unexpected events');
  return data.events.map((raw: unknown): Deadline => {
    if (!isObject(raw)) throw new TypeError('Unexpected event');
    const where = 'event';
    const course = parseCourse(raw.course, 'event.course');
    const action = isObject(raw.action) ? raw.action : null;
    return {
      id: field(raw, 'id', isNumber, where),
      name: field(raw, 'name', isString, where),
      activityname: isString(raw.activityname)
        ? raw.activityname
        : field(raw, 'name', isString, where),
      modulename: field(raw, 'modulename', isString, where),
      instance: field(raw, 'instance', isNumber, where),
      eventtype: field(raw, 'eventtype', isString, where),
      timesort: field(raw, 'timesort', isNumber, where),
      url: field(raw, 'url', isString, where),
      overdue: isBoolean(raw.overdue) ? raw.overdue : false,
      actionName: action && isString(action.name) ? action.name : null,
      actionable: action ? action.actionable === true : false,
      course: { id: course.id, fullname: course.fullname, shortname: course.shortname },
    };
  });
}
