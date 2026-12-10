# Development progress

UCSC Virtual Learning Environment For Students (VLE). Updated with every pull request.
Milestone details are in the [roadmap](docs/ROADMAP.md); the design is in the
[extension plan](docs/reference/ugvle-plus-extension-plan.pdf).

**Overall: 4 of 9 milestones · MVP (`v0.1.0`) 95%**

```
M0 Bootstrap        ██████████ 100%
M1 Recon + scaffold ██████████ 100%
M2 Theme layer      ██████████ 100%
M3 Data layer       ██████████ 100%
M4 Dashboard        █████████░  95%   ← features done; MVP gate next
M5 Google sync      ░░░░░░░░░░   0%
M6 Time-savers      █░░░░░░░░░  15%
M7 Hardening        ░░░░░░░░░░   0%
M8 v2 study tools   ░░░░░░░░░░   0%
```

## Milestones

### ✅ M0 · Bootstrap

- [x] Plan saved in `docs/reference/`, README, roadmap

### ✅ M1 · Recon + scaffold: [#1](https://github.com/YasiruLaki/moodle-plus-ucsc/pull/1), [#2](https://github.com/YasiruLaki/moodle-plus-ucsc/pull/2)

- [x] UGVLE recon: Moodle 4.x Boost, page ids, AJAX availability ([findings](docs/recon.md))
- [x] Synthetic page fixtures (no personal data)
- [x] WXT + TypeScript strict + Preact, host permission for UGVLE only
- [x] Kill switch and "View original"
- [x] ESLint, Prettier, Vitest, size-limit, GitHub Actions CI

### ✅ M2 · Theme layer: [#3](https://github.com/YasiruLaki/moodle-plus-ucsc/pull/3)

- [x] Design tokens, dark / system / compact / accent variants
- [x] Base reskin and per-page stylesheets; UCSC logo kept
- [x] Stylesheets registered before page load (zero flash)
- [x] Popup appearance controls
- [x] Preview gallery (`npm run preview`) and CI screenshots

### ✅ M3 · Data layer: [#4](https://github.com/YasiruLaki/moodle-plus-ucsc/pull/4)

- [x] Main-world bridge for `M.cfg.sesskey`, with DOM fallback
- [x] Batched Moodle AJAX client with typed, validated responses
- [x] Stale-while-revalidate cache (2-minute freshness)
- [x] Adapter: page detection and selectors in one file
- [x] Breakage guard: missing selectors fall back to stock UGVLE, noted in the popup

### 🚧 M4 · Dashboard and deadlines: [#5](https://github.com/YasiruLaki/moodle-plus-ucsc/pull/5)

- [x] Deadline-first dashboard (due-soon timeline, course grid, search and filters)
- [x] Countdown chips on assignments and quizzes
- [x] Toolbar badge (items due in 48 h)
- [x] Course organiser (star synced with Moodle, hide, colour)
- [x] Exam-safe mode: off on quiz attempts and inside Safe Exam Browser, in every script
- [x] Full-page revamp: login, navbar, home, My courses, course, activities, calendar,
      messages, forums, grades, profile; UGVLE teal kept as the default accent
- [x] App layout: sidebar navigation with courses, course hero with stat tiles, home tiles
- [x] Reference look: greeting, due-soon card rail, course rows; navbar search pill; Home fixes
- [ ] **MVP gate:** budget met + one week of daily use → tag `v0.1.0`

### ⏳ M5 · Google sync and reminders

- [ ] iCal feed connect and background refresh
- [ ] Google Calendar sync (`calendar.app.created`), reminders
- [ ] Desktop notifications and 7:00 AM summary
- [ ] Submission status from the assignment page

### 🚧 M6 · Time-savers (file preview pulled forward)

- [x] PDF and PowerPoint preview without downloading (in-page viewer; slides render in a sandbox)

- [ ] Command palette (Ctrl+K), new since last visit, announcements inbox
- [ ] Bulk download, side-panel preview, session guard, draft autosave

### ⏳ M7 · Hardening

- [ ] Performance pass, accessibility, privacy policy, store listing
- [ ] **Public release gate** → `v1.0.0`

### ⏳ M8 · v2 study tools

- [ ] Grades, what-if GPA, timetable, notes, to-dos, focus timer, Sinhala and Tamil UI

## Budget (latest build)

| Check                   | Limit | Now     |
| ----------------------- | ----- | ------- |
| Theme CSS (minified)    | 40 KB | 37.4 KB |
| JS on every page (gzip) | 30 KB | 19.9 KB |
| Dashboard module (gzip) | 25 KB | 19.0 KB |
| Early script (gzip)     | 6 KB  | 3.0 KB  |

## Known findings

- UGVLE blocks `mod_assign_get_submission_status`, `core_course_get_contents`, forum and
  grade functions over AJAX; those features read the page HTML instead (see recon).
- First real-UGVLE run: load `.output/chrome-mv3` unpacked (see README); feedback welcome.
