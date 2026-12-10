# VLE roadmap

Milestones follow the build order in the [extension plan](reference/ugvle-plus-extension-plan.pdf).
Each milestone ends with something that works on real UGVLE. A gate is a checkpoint, not a
date: the next phase starts only when the gate's criteria are met.

Status key: ✅ done · 🚧 in progress · ⏳ planned

## M0 · Repository bootstrap ✅

- Plan saved under `docs/reference/`
- README, roadmap, changelog, contribution rules (branch per feature, PR, conventional commits)

## M1 · Recon + scaffold (week 1) ✅

Branches: `docs/recon`, `chore/scaffold`

- Recon UGVLE: Moodle version and theme, page types by `<body id>`, which `service.php`
  functions are open to AJAX, calendar export form ([findings](recon.md))
- Synthetic HTML fixtures per page type (no personal data)
- WXT + TypeScript (strict) + Preact project, host permission for `ugvle.ucsc.cmb.ac.lk` only
- Global kill switch and per-page "View original" toggle, before any feature
- ESLint, Prettier, Vitest, size-limit, GitHub Actions CI

## M2 · Theme layer (week 2) ⏳

Branch: `feat/theme`

- Design tokens, `base.css`, `dark.css`, density and accent options, one stylesheet per page type
- Service worker registers exactly the CSS the user picked with
  `chrome.scripting.registerContentScripts`, so the choice is made before the page loads
- `document_start` script adds one class to `<html>` and nothing else
- Budget: theme CSS ≤ 40 KB

## M3 · Data layer (week 2) ⏳

Branch: `feat/data-layer`

- Main-world bridge reads `M.cfg.sesskey`
- Batched Moodle AJAX client with response validation
- Stale-while-revalidate cache (skip refresh under 2 minutes)
- `src/adapter/ugvle.ts`: every UGVLE selector and URL in one place
- Breakage guard: missing selectors fall back to stock UGVLE

## M4 · Dashboard and deadlines (weeks 3–4) ⏳

Branches: `feat/dashboard`, `feat/deadline-badges`, `feat/organiser-exam-safe`

- Deadline-first dashboard: "Due soon" timeline coloured by urgency, course grid
- Countdown chips on assignments and quizzes (amber < 24 h, red < 3 h)
- Toolbar badge: items due in the next 48 h
- Course organiser: pin, hide, colour per course
- Exam-safe mode: off on quiz attempts and Safe Exam Browser sessions
- Popup: kill switch, quick toggles, due-soon list

**Gate · MVP beta (`v0.1.0`)**: performance budget met and one week of daily use by the team.

## M5 · Google sync and reminders (weeks 5–6) ⏳

- iCal feed connect (calendar export page), background refresh with no tab open
- Google sign-in (`calendar.app.created`), "UGVLE deadlines" calendar, upsert by Moodle ID
- Reminder schedule, desktop notifications at 24 h / 3 h, 7:00 AM daily summary
- Submission status from the assignment page (the AJAX function is not open on UGVLE)

## M6 · Time-savers (weeks 7–8) ⏳

- Command palette (Ctrl+K) from cached course structure (`core_courseformat_get_state`)
- New since last visit, announcements inbox, bulk download, side-panel preview
- Session-expiry guard (`core_session_time_remaining`), draft autosave

## M7 · Hardening (week 8) ⏳

- Full performance pass, accessibility check, privacy policy, store listing

**Gate · Public release (`v1.0.0`)**: budget met, no open crash bugs, privacy policy published.

## M8 · v2 study tools (ongoing) ⏳

Grades overview, what-if GPA, timetable, notes, to-dos, focus timer, accessibility pack,
Sinhala and Tamil UI, settings sync and backup.

## Performance budget

| Metric                            | Budget                          |
| --------------------------------- | ------------------------------- |
| Frames showing the old UI         | 0                               |
| Theme CSS size                    | ≤ 40 KB                         |
| JS on every page (gzipped)        | ≤ 30 KB                         |
| Script time before first paint    | ≤ 5 ms                          |
| New long tasks (> 50 ms)          | 0                               |
| Layout shift added (CLS)          | < 0.02                          |
| Dashboard visible from warm cache | ≤ 100 ms after DOMContentLoaded |
| Extra memory per tab              | ≤ 15 MB                         |
