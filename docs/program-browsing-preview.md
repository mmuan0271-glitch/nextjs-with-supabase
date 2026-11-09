# Public program browsing preview

The isolated app copy exposes `/programs?category=education`,
`/programs?category=opportunities`, and `/programs?category=activities`. All three
categories work for guests. Opportunities remains an MVP browsing category.
The parent homepage links each card to its corresponding category URL.

The categories are URL-backed tabs. Selecting a tab requests a different result
set. Keyboard users can move with the arrow, Home, and End keys, then select
with Enter or Space. Links remain usable without JavaScript. Visible records
link to `/programs/[id]` details with cost, age/grade requirements, ZIP
restrictions, schedule, deadline, and application information. Education also
links to the study-group preview.

## Data and safety scope

Every program, provider, price, and date in this catalog is explicitly fictional.
There are six youth sample records plus an adult-only test record. No application,
payment, external provider link, or real catalog/database write is offered.
The preview must not be presented as verified program discovery.

`lib/program-catalog.ts` is server-only. One predicate governs both results and
direct detail URLs. Guests and malformed profiles cannot access the adult-only
record. A usable sample profile applies age and grade checks; out-of-zone ZIPs
produce a prominent warning while retaining otherwise eligible records. The
full source catalog is not sent to a client component. Generic detail-page
metadata never reveals a restricted program title before the eligibility check.

Profiles come only from the server's known synthetic fixture selector, not an
age, grade, ZIP, or user ID supplied in program query parameters. These fixtures
do not authenticate real people or establish production authorization. The
future live catalog still needs reviewed real records, Supabase integration,
and RLS/backend checks against each authenticated user's saved profile.

A sample profile can report a visible program to the demo moderation queue.
The report endpoint independently checks program visibility before accepting it.
The catalog's sample text must not be copied into a live provider directory.

## Verification

Ten server predicate checks cover category scoping, guest/minor detail bypass,
malformed profiles, eligible adult access, ZIP mismatch/in-zone/unknown states,
and profile age/grade changes. See the task's review artifacts for test output.
The parent task verifies the complete browser flow and production build once
all shared preview modules are ready. Main and production remain unchanged.
