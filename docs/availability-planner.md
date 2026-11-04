# Weekly availability planner

`/planner` implements the PRD's availability-grid foundation without accounts,
database changes, credentials, or additional dependencies. The home screen links
to it through **Plan your free time**. Both guests and signed-in visitors can
use it; this route does not read or refresh an authentication session.

Students select recurring one-hour windows from 7am through 10pm in Philadelphia
time (`America/New_York`). Desktop shows the full week; phones show one day at
a time with keyboard-accessible day tabs. The summary merges adjacent hours.
Quick additions preserve existing selections. Clear and Undo are reversible.

Device persistence is optional and off initially. Without it, the plan stays
only in component memory. Opting in saves only version, timezone, and slot IDs
to the browser's `connectphl.availability.v1` key. Turning it off removes the
saved copy. No identity, age, ZIP, coordinates, Auth tokens, or profile data is
collected. The interface explains that anyone sharing the browser can see a
saved plan. Invalid saved data is rejected; blocked storage leaves planning
usable in memory. Changes in another tab disable persistence here to prevent
accidentally restoring a copy that was removed elsewhere.

This is a working personal planner, not program booking or automatic matching.
No catalog exists on main yet, so program matching and Supabase synchronization
are deferred. The consistent weekday IDs, timezone and start/end hour ranges
can support a reviewed future integration without claiming it already exists.

The original planner demo is on `feature/weekly-availability`. The combined
calendar/agreement preview is documented in `combined-calendar-agreement-demo.md`.
Main and production must remain unchanged. The user requires permission followed by a separate second
confirmation before any future main-branch mutation (see `AGENTS.md`).
