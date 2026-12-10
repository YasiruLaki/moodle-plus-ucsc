import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ORIGIN } from '../../adapter/ugvle';
import type { DashboardData } from '../../moodle/api';
import type { Course, Deadline } from '../../moodle/types';
import { DISPLAY_TIME_ZONE, countdown, formatDue, urgencyOf } from '../deadlines/urgency';
import type { CoursePref, CoursePrefs } from '../organiser/prefs-model';
import { visibleCourses, visibleDeadlines, type CourseFilter, type DeadlineRange } from './model';

export type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; data: DashboardData; savedAt: number; refreshing: boolean; error?: string }
  | { status: 'error'; error: string };

export interface DashboardUser {
  name: string;
  initials: string;
}

export interface OrganiserActions {
  onStar: (course: Course, starred: boolean) => void;
  onPref: (course: Course, patch: CoursePref) => void;
}

export interface DashboardProps {
  state: LoadState;
  now: number;
  user?: DashboardUser | null;
  onRefresh?: () => void;
  prefs?: CoursePrefs;
  organiser?: OrganiserActions;
}

const RANGES: [DeadlineRange, string][] = [
  ['week', 'This week'],
  ['month', '30 days'],
  ['all', 'All'],
];

const COURSE_FILTERS: [CourseFilter, string][] = [
  ['inprogress', 'In progress'],
  ['starred', 'Starred'],
  ['all', 'All'],
];

function greeting(now: number): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hour12: false,
      timeZone: DISPLAY_TIME_ZONE,
    }).format(now),
  );
  return hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
}

export function Dashboard({ state, now, user, onRefresh, prefs = {}, organiser }: DashboardProps) {
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<DeadlineRange>('week');
  const [filter, setFilter] = useState<CourseFilter>('inprogress');
  const search = useRef<HTMLInputElement>(null);

  // "/" focuses search, as on most sites with a search box.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.composedPath()[0] as HTMLElement | undefined;
      const typing = target?.closest?.('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        search.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const data = state.status === 'ready' ? state.data : null;
  const deadlines = useMemo(
    () => (data ? visibleDeadlines(data.deadlines, { query, range, now }) : []),
    [data, query, range, now],
  );
  const courses = useMemo(
    () => (data ? visibleCourses(data.courses, { query, filter, now, prefs }) : []),
    [data, query, filter, now, prefs],
  );
  const hiddenCount = Object.values(prefs).filter((p) => p.hidden).length;
  const courseFilters: [CourseFilter, string][] = hiddenCount
    ? [...COURSE_FILTERS, ['hidden', `Hidden (${hiddenCount})`]]
    : COURSE_FILTERS;

  return (
    <div class="dash">
      <header class="hello">
        <div>
          <p class="hello-small">{greeting(now)}</p>
          <h2 class="hello-name">{user?.name ?? 'Welcome back'}</h2>
        </div>
        <Status state={state} now={now} onRefresh={onRefresh} />
      </header>

      <label class="search">
        <SearchIcon />
        <input
          ref={search}
          type="search"
          placeholder="Search courses and deadlines"
          aria-label="Search courses and deadlines"
          value={query}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        <kbd aria-hidden="true">/</kbd>
      </label>

      <section aria-labelledby="vle-due">
        <header class="section-head">
          <h3 id="vle-due">Due soon {data && <span class="count">{deadlines.length}</span>}</h3>
          <a class="view-all" href={`${ORIGIN}/calendar/view.php?view=upcoming`}>
            View all
          </a>
        </header>
        {!query && <Chips value={range} options={RANGES} onChange={setRange} label="Range" />}
        {state.status === 'loading' && <Skeleton kind="rail" />}
        {state.status === 'error' && <p class="empty">{state.error}</p>}
        {data &&
          (deadlines.length ? (
            <ol class="rail">
              {deadlines.map((d) => (
                <DeadlineCard key={d.id} deadline={d} now={now} />
              ))}
            </ol>
          ) : (
            <p class="empty">
              {query ? 'No deadlines match your search.' : 'Nothing due. Enjoy the break.'}
            </p>
          ))}
      </section>

      <section aria-labelledby="vle-courses">
        <header class="section-head">
          <h3 id="vle-courses">
            Ongoing courses {data && <span class="count">{courses.length}</span>}
          </h3>
          <a class="view-all" href={`${ORIGIN}/my/courses.php`}>
            View all
          </a>
        </header>
        {!query && (
          <Chips value={filter} options={courseFilters} onChange={setFilter} label="Courses" />
        )}
        {state.status === 'loading' && <Skeleton kind="list" />}
        {data &&
          (courses.length ? (
            <ul class="ongoing">
              {courses.map((c) => (
                <CourseRow key={c.id} course={c} pref={prefs[c.id]} organiser={organiser} />
              ))}
            </ul>
          ) : (
            <p class="empty">{query ? 'No courses match your search.' : 'No courses here yet.'}</p>
          ))}
      </section>
    </div>
  );
}

const TINT: Record<string, string> = {
  overdue: 'rose',
  red: 'rose',
  amber: 'peach',
  soon: 'lavender',
  later: 'mint',
};

function DeadlineCard({ deadline: d, now }: { deadline: Deadline; now: number }) {
  const due = d.timesort * 1000;
  const urgency = d.overdue ? 'overdue' : urgencyOf(due, now);
  return (
    <li class={`due-card tint-${TINT[urgency]}`}>
      <div class="due-top">
        <span class={`chip u-${urgency}`}>{countdown(due, now)}</span>
        <span class="tag">{d.course.shortname}</span>
      </div>
      <a class="due-name" href={d.url}>
        {d.activityname}
      </a>
      <time class="due-time" dateTime={new Date(due).toISOString()}>
        {formatDue(due)}
      </time>
      <a class="due-action" href={d.url}>
        {d.actionable && d.actionName ? d.actionName : 'Open'}
      </a>
    </li>
  );
}

function CourseRow({
  course: c,
  pref,
  organiser,
}: {
  course: Course;
  pref?: CoursePref;
  organiser?: OrganiserActions;
}) {
  const progress = c.progress === null ? null : Math.round(c.progress);
  const thumbStyle = pref?.color
    ? { background: pref.color }
    : c.courseimage
      ? { backgroundImage: `url("${c.courseimage}")` }
      : undefined;
  return (
    <li class="course-item" style={pref?.color ? { '--course-color': pref.color } : undefined}>
      <a class="course-row" href={c.viewurl}>
        <span class="thumb" style={thumbStyle} />
        <span class="course-main">
          <span class="course-top">
            <span class="tag">{c.shortname}</span>
            <span class="continue">Continue ›</span>
          </span>
          <span class="course-name">{c.fullname}</span>
          {progress !== null && (
            <span class="progress" aria-label={`${progress}% complete`}>
              <span class="bar">
                <span style={{ width: `${progress}%` }} />
              </span>
              <span class="pct">{progress}%</span>
            </span>
          )}
        </span>
      </a>
      {organiser && (
        <span class="course-actions">
          <button
            type="button"
            class={c.isfavourite ? 'act starred' : 'act'}
            aria-pressed={c.isfavourite}
            aria-label={c.isfavourite ? `Unstar ${c.shortname}` : `Star ${c.shortname}`}
            title={c.isfavourite ? 'Unstar' : 'Star (also in Moodle)'}
            onClick={() => organiser.onStar(c, !c.isfavourite)}
          >
            {c.isfavourite ? '★' : '☆'}
          </button>
          <label class="act colour" title="Course colour">
            <span class="dot" style={pref?.color ? { background: pref.color } : undefined} />
            <input
              type="color"
              aria-label={`Colour for ${c.shortname}`}
              value={pref?.color ?? '#2f5bea'}
              onChange={(e) => organiser.onPref(c, { color: e.currentTarget.value })}
            />
          </label>
          <button
            type="button"
            class="act"
            aria-label={pref?.hidden ? `Show ${c.shortname} again` : `Hide ${c.shortname}`}
            title={pref?.hidden ? 'Show on the dashboard' : 'Hide from the dashboard'}
            onClick={() => organiser.onPref(c, pref?.hidden ? { hidden: false } : { hidden: true })}
          >
            {pref?.hidden ? '↺' : '✕'}
          </button>
          {pref?.color && (
            <button
              type="button"
              class="act"
              aria-label={`Reset colour for ${c.shortname}`}
              title="Reset colour"
              onClick={() => organiser.onPref(c, { color: undefined })}
            >
              ◌
            </button>
          )}
        </span>
      )}
    </li>
  );
}

function Chips<T extends string>(props: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div class="chips" role="radiogroup" aria-label={props.label}>
      {props.options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={props.value === key}
          onClick={() => props.onChange(key)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Status({ state, now, onRefresh }: Omit<DashboardProps, 'user'>) {
  if (state.status !== 'ready') return null;
  const minutes = Math.round((now - state.savedAt) / 60_000);
  const label = state.refreshing
    ? 'Updating…'
    : state.error
      ? state.error
      : minutes < 1
        ? 'Updated just now'
        : `Updated ${minutes} min ago`;
  return (
    <span class="status">
      {label}
      {onRefresh && (
        <button
          type="button"
          class="icon"
          aria-label="Refresh"
          disabled={state.refreshing}
          onClick={onRefresh}
        >
          <RefreshIcon />
        </button>
      )}
    </span>
  );
}

function Skeleton({ kind }: { kind: 'rail' | 'list' }) {
  return (
    <div class={`skeleton ${kind}`} aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
    <path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
);

const RefreshIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path
      d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);
