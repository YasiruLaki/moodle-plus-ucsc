# Fixtures

Hand-written HTML that mirrors the structure of real UGVLE pages (Moodle 4.x, Boost).
They contain no real names, ids or course content. Tests load them with happy-dom to check
DOM transforms and the breakage guard. See `docs/recon.md` for where the structure comes from.

Keep markup minimal: only the elements and attributes the adapter relies on, plus enough
surrounding layout to catch selectors that are too broad.
