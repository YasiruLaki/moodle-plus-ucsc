# UGVLE recon findings

Recorded on 2026-12-10 from a logged-in student session. No personal data was kept; the
fixtures in `fixtures/` are hand-written from the observed structure.

## Platform

- Moodle 4.x with the **Boost** theme (`M.cfg.theme === "boost"`), drawers layout
  (`uses-drawers`, `#theme_boost-drawers-courseindex`, `#theme_boost-drawers-blocks`).
- `M.cfg` exposes `wwwroot`, `sesskey`, `sessiontimeout`, `sessiontimeoutwarning`,
  `usertimezone`, `courseId`, `contextid`.
- Primary navigation: Home, Dashboard, My courses, More (`nav.moremenu`).
- Session timeout is 8 hours (`core_session_time_remaining` returned ~28 800 s).

## Page types

| Page                   | `<body id>`                                            | Layout class                                         |
| ---------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| Dashboard              | `page-my-index`                                        | `pagelayout-mydashboard`                             |
| My courses             | `page-my-index`                                        | `pagelayout-mycourses`                               |
| Course (topics format) | `page-course-view-topics`                              | `pagelayout-course`                                  |
| Assignment             | `page-mod-assign-view`                                 | `pagelayout-incourse`                                |
| Quiz                   | `page-mod-quiz-view`, attempt: `page-mod-quiz-attempt` | `pagelayout-incourse`, attempt: `pagelayout-secure`* |
| Calendar               | `page-calendar-view`                                   | `pagelayout-standard`                                |
| Calendar export        | `page-calendar-export`                                 | `pagelayout-standard`                                |
| Grades overview        | `page-grade-report-overview-index`                     | `pagelayout-standard`                                |
| Preferences            | `page-user-preferences`                                | `pagelayout-admin`                                   |

\* Quiz ids follow Moodle's standard naming; not opened during recon to stay out of
assessments. Dashboard and My courses share a body id, so page detection also checks
`pagelayout-*`.

## Dashboard markup

- Blocks: `section[data-block="timeline"]`, `section[data-block="recentlyaccesseditems"]`,
  calendar block. Main column is `#region-main`, block column `#block-region-content`.
- Timeline renders client-side with placeholders (`[data-region="event-list-loading-placeholder"]`).

## Course page markup

- Sections: `li.section.course-section[data-for="section"][data-id][data-number]`, title in
  `h3.sectionname`.
- Activities: `li.activity.activity-wrapper.modtype_<mod>[data-for="cmitem"][data-id]`,
  id `module-<cmid>`, link `a.aalink` to `/mod/<mod>/view.php?id=<cmid>`.
- Course index drawer: `#courseindex`.

## Assignment page markup

- Dates: `[data-region="activity-dates"]` with "Opened:" and "Due:" lines.
- Status table: `.submissionstatustable` with rows "Submission status", "Grading status",
  "Time remaining", "Last modified", "Submission comments". The status cell carries Moodle's
  state class (`submissionstatussubmitted`, `submissionnotgraded`, `overdue`, …).

## AJAX (`/lib/ajax/service.php`) availability

Moodle stops a batch at the first failing call, so every function was probed on its own.

| Function                                                      | Available                | Used for                                         |
| ------------------------------------------------------------- | ------------------------ | ------------------------------------------------ |
| `core_calendar_get_action_events_by_timesort`                 | ✅                       | Due-soon timeline, badges                        |
| `core_course_get_enrolled_courses_by_timeline_classification` | ✅                       | Course grid                                      |
| `core_course_get_recent_courses`                              | ✅                       | Recent courses                                   |
| `core_courseformat_get_state`                                 | ✅                       | Course structure (palette, new since last visit) |
| `core_calendar_get_calendar_upcoming_view`                    | ✅                       | Fallback event source                            |
| `core_course_set_favourite_courses`                           | ✅                       | Sync pins with Moodle starred courses            |
| `core_session_time_remaining`, `core_session_touch`           | ✅                       | Session-expiry guard                             |
| `core_message_get_unread_conversations_count`                 | ✅                       | Unread badge                                     |
| `mod_assign_get_submission_status`                            | ❌ `servicenotavailable` | → parse assignment page                          |
| `mod_assign_get_assignments`                                  | ❌                       | → action events + page                           |
| `core_course_get_contents`                                    | ❌                       | → `core_courseformat_get_state`                  |
| `mod_forum_get_forum_discussions`                             | ❌                       | → parse forum pages                              |
| `gradereport_user_get_grade_items`                            | ❌                       | → parse gradebook pages                          |
| `core_course_get_courses_by_field`                            | ❌                       | → enrolled courses                               |

Observed action events in the next 60 days were all `assign/due`, with
`action.name` such as "Add submission" and `overdue` set by Moodle.

## Calendar export

`/calendar/export.php` is a standard Moodle form (`core_calendar_export_form`):
`events[exportevents]` (`all`, `categories`, `courses`, `groups`, `user`),
`period[timeperiod]` (`weeknow`, `monthnow`, `recentupcoming`, `custom`) and a
`generateurl` submit ("Get calendar URL"). Choosing `all` + `recentupcoming` yields the iCal URL
used for background sync.

## Consequences for the plan

- Submission status (M5) comes from the assignment page, fetched in the background with
  the session cookie, not from AJAX.
- Course structure for the command palette (M6) comes from `core_courseformat_get_state`.
- Announcements and grades (M6, v2) need HTML parsing; fixtures cover those pages.
