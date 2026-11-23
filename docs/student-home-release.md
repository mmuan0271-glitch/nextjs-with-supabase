# Student homepage release candidate

This release is prepared from main commit `02287dd`, with the student homepage
reviewed in preview commit `8dd848a` adapted to the existing production catalog.
The original feature branch and its other drafts are preserved.

The release opens the app at `/home`. Signed-in students get the cream/teal
homepage with the student greeting, search, filters, category cards, and featured
cards based on the provided screenshots. Guests have a neutral greeting and
Sign in/Create account actions, and can browse every category freely. Sign-out
and the sign-in back link return to the homepage. The older combined demo is
preserved. The teacher homepage remains a separate future screen.

Search supports all categories, preserves its query across category tabs and
profile/auth detours, and keeps backend eligibility enforcement. Featured cards
load the current production `browse_programs` results with the request's Auth
context; no service-role access or invented live programs are introduced.
Residency warnings remain visible. Existing saved availability drives the
schedule filter. Interest editing is part of the separate matching draft.

Bookmarks store listing IDs in the current browser tab, scoped by the current
account, and show only currently available records. They do not sync between
devices or create Supabase rows. Notifications has an empty state; the account
menu and next-step links reach Smart Profile, planner, study groups, and terms.
The public no-script entry retains native category/search navigation; existing
dynamic results use JavaScript.

No database migration, signup-age rule, agreement publication, authentication
email setting, teacher permission, or new resource catalog is included. Those
drafts are not required to release the homepage. Vercel preview builds force
sample mode; production builds keep the real Supabase connection.

This document is a release candidate, not evidence that main or production has
been changed. The user's separate final confirmation is required by AGENTS.md.
