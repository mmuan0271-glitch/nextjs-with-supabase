# Supabase implementation for the six MVP priorities

Update: [Connected MVP review branch](supabase-connected-mvp.md) now wires these
repositories to the app behind an explicit build-time mode. The default remains
the isolated fictional preview; no hosted migration has been applied.

This branch contains two separate implementations:

- The active hosted preview uses fictional account selections, program fixtures,
  and a bounded per-browser study-group workspace. It does not send real student
  data, create real accounts, submit applications, or write to live Supabase.
- The reviewed backend files below implement authenticated profile persistence,
  catalog eligibility, private study-group meetings, safety reports, and trusted
  moderation against the app's Supabase schema. They are prepared and locally
  tested. They have not been installed or activated on the live project.

## Existing database and migration order

The existing project uses the seven-table profile subset originally supplied in
`connectphl-profile-registration.sql`: private staff/guardian receipts, interests,
consent documents, profiles, user consents, and profile interests. Preserve it.
Do not run the original full 18-table installer over those existing objects.

The additive path for that known subset is:

1. Review `supabase/migrations/202611090001_smart_profile.sql`. It preserves the
   existing profile tables and upgrades create/edit RPCs with explicit current
   agreement acceptance and owner-only access.
2. Review `supabase/migrations/202611090002_catalog_and_groups.sql`. It adds the
   eleven missing catalog/availability/study-group/report tables and their RLS,
   functions, and grants. Its transaction rolls back if a new table already
   exists or the required profile migration is absent. It deliberately refuses
   the separate unshipped verified-access broker, whose policies need a combined
   review rather than silently replacing them.

These files are review artifacts, not approval to install anything. A future
main/production release still requires the user's two separate confirmations.
Do not drop existing accounts, profiles, consent rows, or tables to resolve a
conflict. Inspect unexpected objects and reconcile them in a new migration.

No migration publishes demo agreement wording, inserts youth profiles, assigns
staff authority, manufactures guardian receipts, or creates real program data.
The three category labels are the only catalog records seeded by migration 002.

## Backend enforcement

The catalog is readable without login through `browse_programs`. The same
`can_view_program` predicate protects raw program rows, related metadata, and
RPC results. Guest/unknown profiles cannot see 18+ programs. Consented profiles
are matched against age, grade, and optional GPA requirements. A usable minor
profile cannot retrieve an 18+ record by changing a URL or querying its ID.
Trusted staff have administrative RLS access to catalog records; this authority
comes solely from `connectphl_private.staff_accounts`.

Residency mismatch remains visible with `residency_warning`; it does not hide a
listing. Guest results prompt the student to check eligible ZIP codes. Published
records require a reviewed, verified organization, known cost, reviewer, source,
and any required eligible ZIP rows. Application links are HTTPS catalog fields.
The migration does not assert that a listing's external content is accurate;
providers/programs still require a real review process before publication.

Study groups require a current consented profile and any necessary trusted
under-13 approval. Creation atomically makes a pending group, owner membership,
and private meeting details. A trusted moderator approves discoverability.
Joining enforces the group's grade range, future meeting, status, moderation,
capacity, and prior removal. Joins/leaves lock the parent group row to serialize
last-seat decisions. Profile-dependent actions lock the profile before the group
so consent withdrawal cannot leave a newly joined active membership afterward.

The group discovery projection does not grant students `created_by` access.
Exact meeting addresses and online links are in a separate member-only table.
Leaving, removal, hidden moderation, or consent withdrawal revokes access to
those details. Do not enter a student's home address as a group location.

Reports are private to the reporter and trusted safety staff. A report must
refer to a visible program/group; member reports require shared active group
membership. Filing a report does not automatically hide another student's group.
Only trusted staff can approve/hide a group, remove a member, or resolve a report.
Deleting a referenced account/resource unlinks foreign keys while preserving the
opaque report target reference. Define a reviewed report retention/deletion
policy before a real launch.

`withdraw_consent` revokes active receipts, removes the student's eligibility
profile/optional matching data, closes their groups, and leaves their memberships.
It does not delete the Supabase Auth account or silently erase safety reports.

## Server integration

`lib/profiles/repository.ts` implements profile load/create/update. Its owner
comes from the verified Auth token, not an input or URL parameter.

`lib/mvp/repository.ts` exposes:

- `browsePrograms` and `getProgram` for public discovery and eligible details.
- `listStudyGroups`, `studyGroupDetails`, `createStudyGroup`, and
  `actOnStudyGroup` for group discovery and membership.
- `submitReport`, `listReports`, `moderateStudyGroup`, `moderateGroupMember`, and
  `moderateReport` for the safety flow.
- `withdrawConsent` for account-linked profile/consent withdrawal.

Pass a fresh per-request Supabase **user client**, never an admin/service client,
for student access. Mutations verify `auth.getUser` against the exact session
access token and pin that token for the RPC so a concurrent account switch
cannot retarget the operation. Neither caller-provided user IDs nor metadata
roles determine actor ownership or moderator authority. SQL remains the final
authorization boundary even if a client skips a form or changes a request.

The real mode connects these modules to authenticated server actions, separately
from fictional cookie personas. A
demo cookie must never be translated into a real Auth UUID or an admin database
client. A reviewed release must switch the active routes to authenticated user
clients and these repositories, replace sample lists with curated catalog rows,
and retain the guest discovery path.

## Validation and limits

The backend test suite installs the original seven-table subset, migration 001,
and migration 002 into an isolated local PGlite PostgreSQL engine with synthetic
Auth roles/users. It verifies preservation of existing profiles/consents, RLS on
all 18 tables, guest categories, raw/RPC/detail age filtering, ZIP warnings,
matching changes after edits, publication checks, group privacy/capacity/grades,
report privacy, trusted moderation, consent withdrawal, and conflict rollback.

The repository tests execute the actual transpiled TypeScript with synthetic
SDK boundaries. They verify public browsing without Auth, hidden details,
missing/invalid sessions, token pinning, rejected malformed resources/actions,
meeting validation, no caller-selected owner/reporter, database moderator denial
even with untrusted admin metadata, and missing-RPC failure states.

Evidence is saved outside the app in
`/workspace/reviews/connectphl-mvp-next/backend/`:

- `sql-results.json`: 23 SQL/RLS checks passed.
- `repository-results.json`: 11 repository checks passed.

PGlite verifies real PostgreSQL SQL/RLS semantics; it is not the deployed
Supabase Auth/PostgREST stack and does not establish hosted performance or
multi-connection race behavior. Parent-row locking is implemented in the SQL;
concurrent real connections should be exercised during release verification.
A final live account/profile/catalog round trip remains necessary after the
reviewed migrations and app integration are explicitly approved.

No live database has been changed. The team still needs its reviewed published
sensitive-data agreement, a real guardian-verification process for under-13
profiles, curated verified programs, and trusted moderation operations. These
requirements must not be replaced with demo acceptance or sample role switches.
