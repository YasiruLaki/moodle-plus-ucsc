# UCSC Virtual Learning Environment For Students (VLE)

A Chrome and Edge extension (Manifest V3) that reskins UCSC's UGVLE and adds study features
on top of it: a deadline-first dashboard, countdown badges, reminders and Google Calendar sync.

Moodle stays the source of truth for courses, files, deadlines and grades. The extension runs
only on `ugvle.ucsc.cmb.ac.lk`, uses your existing logged-in session, and never sees or stores
a password. The new look keeps the UCSC logo that UGVLE shows in its header.

> Unofficial. Not affiliated with UCSC. Works with Moodle.

## Principles

1. **Progressive enhancement**: enhance the page Moodle sends; never block it.
2. **Cache first, refresh after**: show saved data instantly, then update quietly.
3. **Least work on the critical path**: anything not needed for the first paint waits until
   the browser is idle.
4. **Safe to fail**: if anything breaks, the original UGVLE page still works.

## Development

Requires Node 22 or later.

```sh
npm install
npm run dev          # Chrome with hot reload
npm run dev:edge     # Edge
npm run build        # production build in .output/chrome-mv3
npm run zip          # store-ready zip
```

### Preview without logging in

```sh
npm run preview        # gallery at http://localhost:5180/preview/
npm run preview:shots  # PNGs of every page in light and dark, in .output/preview/
```

The gallery renders the saved pages in `fixtures/` with the real theme stylesheets. Switch
page, theme, density, accent, width and "View original" from the toolbar; the URL keeps the
state so a view can be bookmarked. CI attaches the same screenshots to every pull request
(Actions run → Artifacts → `preview-screenshots`).

To try a build by hand, open `chrome://extensions`, turn on Developer mode, choose
**Load unpacked** and pick `.output/chrome-mv3`.

| Script                                  | What it checks                                |
| --------------------------------------- | --------------------------------------------- |
| `npm run compile`                       | TypeScript (strict)                           |
| `npm run lint` / `npm run format:check` | ESLint and Prettier                           |
| `npm test`                              | Vitest + happy-dom against `fixtures/`        |
| `npm run size`                          | size-limit performance budget (after a build) |

## How it works

| Part           | Runs                   | Job                                                 |
| -------------- | ---------------------- | --------------------------------------------------- |
| Early script   | `document_start`       | Adds one class to `<html>`; nothing else            |
| Content script | After the DOM is ready | Page router; loads only the modules this page needs |
| Service worker | On alarms and messages | Registers the content scripts the settings call for |
| Popup          | When opened            | Kill switch, "View original" for the current page   |

All UGVLE-specific URLs and selectors live in [`src/adapter/ugvle.ts`](src/adapter/ugvle.ts).
The extension switches itself off on quiz attempts and inside Safe Exam Browser.

## Docs

- [Extension plan (PDF)](docs/reference/ugvle-plus-extension-plan.pdf): the full design
- [Progress](PROGRESS.md): where development stands
- [Roadmap and milestones](docs/ROADMAP.md)
- [UGVLE recon findings](docs/recon.md)

## Contributing

- Branch per feature off `main`; merge by pull request with one reviewer.
- CI must pass lint, tests and `size-limit` before merge.
- [Conventional commit](https://www.conventionalcommits.org/) messages; releases are tagged
  with semantic versions (`v0.1.0` is the MVP).
