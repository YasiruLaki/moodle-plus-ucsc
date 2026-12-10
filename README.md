# UGVLE+

A Chrome and Edge extension (Manifest V3) that reskins UCSC's UGVLE and adds study features
on top of it: a deadline-first dashboard, countdown badges, reminders and Google Calendar sync.

Moodle stays the source of truth for courses, files, deadlines and grades. The extension runs
only on `ugvle.ucsc.cmb.ac.lk`, uses your existing logged-in session, and never sees or stores
a password.

> Unofficial. Not affiliated with UCSC. Works with Moodle.

## Principles

1. **Progressive enhancement**: enhance the page Moodle sends; never block it.
2. **Cache first, refresh after**: show saved data instantly, then update quietly.
3. **Least work on the critical path**: anything not needed for the first paint waits until
   the browser is idle.
4. **Safe to fail**: if anything breaks, the original UGVLE page still works.

## Docs

- [Extension plan (PDF)](docs/reference/ugvle-plus-extension-plan.pdf): the full design
- [Roadmap and milestones](docs/ROADMAP.md)

## Contributing

- Branch per feature off `main`; merge by pull request with one reviewer.
- CI must pass lint, tests and `size-limit` before merge.
- [Conventional commit](https://www.conventionalcommits.org/) messages; releases are tagged
  with semantic versions (`v0.1.0` is the MVP).
