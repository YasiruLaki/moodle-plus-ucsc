import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { DashboardData } from '../../moodle/api';
import type { Course, Deadline } from '../../moodle/types';
import { countdown, formatDue, urgencyOf } from '../deadlines/urgency';
import { visibleCourses, visibleDeadlines, type CourseFilter, type DeadlineRange } from './model';

export type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; data: DashboardData; savedAt: number; refreshing: boolean; error?: string }
  | { status: 'error'; error: string };

export interface DashboardProps {
  state: LoadState;
  now: number;
  onRefresh?: () => void;
}

const RANGES: [DeadlineRange, string][] = [
  ['week', 'Next 7 days'],
  ['month', 'Next 30 days'],
  ['all', 'All'],
];

const COURSE_FILTERS: [CourseFilter, string][] = [
  ['inprogress', 'In progress'],
  ['starred', 'Starred'],
  ['all', 'All'],
];

export function Dashboard({ state, now, onRefresh }: DashboardProps) {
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
    () => (data ? visibleCourses(data.courses, { query, filter, now }) : []),
    [data, query, filter, now],
  );

  return (
    <div class="dash">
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

      <section class="panel" aria-labelledby="vle-due">
        <header class="panel-head">
          <h2 id="vle-due">Due soon {data && <span class="count">{deadlines.length}</span>}</h2>
          {!query && <Chips value={range} options={RANGES} onChange={setRange} label="Range" />}
          <Status state={state} now={now} onRefresh={onRefresh} />
        </header>
        {state.status === 'loading' && <Skeleton rows={3} />}
        {state.status === 'error' && <p class="empty">{state.error}</p>}
        {data &&
          (deadlines.length ? (
            <ol class="deadlines">
              {deadlines.map((d) => (
                <DeadlineRow key={d.id} deadline={d} now={now} />
              ))}
            </ol>
          ) : (
            <p class="empty">
              {query
                ? 'No deadlines match your search.'
                : `Nothing due in the ${RANGES.find(([r]) => r === range)![1].toLowerCase()}.`}
            </p>
          ))}
      </section>

      <section class="panel" aria-labelledby="vle-courses">
        <header class="panel-head">
          <h2 id="vle-courses">My courses {data && <span class="count">{courses.length}</span>}</h2>
          {!query && (
            <Chips value={filter} options={COURSE_FILTERS} onChange={setFilter} label="Courses" />
          )}
        </header>
        {state.status === 'loading' && <Skeleton rows={2} grid />}
        {data &&
          (courses.length ? (
            <ul class="courses">
              {courses.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </ul>
          ) : (
            <p class="empty">{query ? 'No courses match your search.' : 'No courses here yet.'}</p>
          ))}
      </section>
    </div>
  );
}

function DeadlineRow({ deadline: d, now }: { deadline: Deadline; now: number }) {
  const due = d.timesort * 1000;
  const urgency = d.overdue ? 'overdue' : urgencyOf(due, now);
  return (
    <li class={`deadline u-${urgency}`}>
      <span class={`chip u-${urgency}`}>{countdown(due, now)}</span>
      <div class="deadline-main">
        <a class="deadline-name" href={d.url}>
          {d.activityname}
        </a>
        <span class="meta">
          <span class="tag">{d.course.shortname}</span>
          <time dateTime={new Date(due).toISOString()}>{formatDue(due)}</time>
        </span>
      </div>
      {d.actionable && d.actionName && (
        <a class="action" href={d.url}>
          {d.actionName}
        </a>
      )}
    </li>
  );
}

function CourseCard({ course: c }: { course: Course }) {
  const progress = c.progress === null ? null : Math.round(c.progress);
  return (
    <li class="course">
      <a class="course-link" href={c.viewurl}>
        <span
          class="course-cover"
          style={c.courseimage ? { backgroundImage: `url("${c.courseimage}")` } : undefined}
        />
        <span class="course-body">
          <span class="meta">
            <span class="tag">{c.shortname}</span>
            {c.isfavourite && (
              <span class="star" aria-label="Starred">
                ★
              </span>
            )}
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
          <span class="continue">Continue ›</span>
        </span>
      </a>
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

function Status({ state, now, onRefresh }: DashboardProps) {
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

function Skeleton({ rows, grid }: { rows: number; grid?: boolean }) {
  return (
    <div class={grid ? 'skeleton grid' : 'skeleton'} aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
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
