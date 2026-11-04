# Smart Profile: agreement and setup demo

Open `/preview/smart-profile` on this branch's separate preview deployment.
This standalone screen does not invoke the unshipped teacher/email broker.
The combined calendar preview at `/preview/connectphl` reuses it with in-memory
navigation support; see `combined-calendar-agreement-demo.md`. Main and
production remain unchanged.

The user can read the clearly labeled sample sensitive-data agreement, explicitly
accept its unchecked checkbox, enter sample age/grade/five-digit ZIP details,
and review the result. The acceptance time/version exist only in component
memory. No Auth user, real consent receipt, localStorage item, cookie, or
database record is created. Restart, reload, or guest browsing discards the
draft; guest browsing also clears the acceptance. The exact route bypasses
Supabase session refresh. No demo links navigate into real authentication.

The draft agreement outlines minimum data, eligibility use, private profiles,
free guest browsing, and guardian approval. It explicitly still needs team
review, actual contact information, and retention/deletion rules. It is not an
approved policy or a claim of legal compliance and must not be published into
the live `consent_documents` table as-is.

The demo validates age, grade and ZIP, preserving leading zeroes. Under-13
details lead to a guardian-approval-needed screen, with no self-approval or
fake verification bypass. No profile result is produced on that path. Fields
are disabled until hydration so a no-JavaScript submission cannot send personal
information to the server.

For a later real implementation, use the existing private `profiles` and consent
RPC draft, derive identity on the server, persist actual agreement version and
acceptance, and require the real guardian verification process when applicable.
The browser-only demo validation does not replace those backend controls.

The user requires explicit permission and a separate second confirmation before
any main-branch change or production publication (see `AGENTS.md`). This task
authorizes the demo only.
