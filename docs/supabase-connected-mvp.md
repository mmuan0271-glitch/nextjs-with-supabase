# Connected MVP review branch

`feature/supabase-mvp-integration` adds real Supabase paths to the existing
ConnectPHL preview. Main, the production deployment, and the hosted database have
not been changed. The newer Figma Make reference remains unread because its
website/API requests return CONNECT 403; these changes preserve the approved
cream/slate theme and do not claim to reproduce that reference.

## Deployment modes

- Vercel feature previews always use isolated demo mode, even if a shared public
  mode variable requests Supabase. Local development defaults to the preview. Sample accounts, programs, calendar,
  groups and moderation remain available without creating accounts, sending
  emails, or accessing live student data. Production Supabase variables alone
  cannot enable connected actions.
- Vercel production always uses real Supabase Auth. The server/browser mode is
  bound by `next.config.ts`; a stale demo variable cannot disable real accounts.
- Connected tests outside Vercel previews explicitly opt in with
  `NEXT_PUBLIC_CONNECTPHL_MODE=supabase`, plus the
  public Supabase URL and publishable/anon key. Auth forms use Supabase Auth;
  profile, catalog, groups, availability and reports use authenticated server
  actions, per-request clients, and database RLS. Demo mutation endpoints return
  404. A service/admin key is never used for student actions.

The production-mode correction prevents simulated Auth in production, but does
not complete the database/content/consent setup. Follow
[the production release review](production-release-review.md) before merging.
Use a separate Supabase project/branch for any connected hosted preview. Never
point a demonstration account selector at the production database.

## What is connected

1. Signup reads the current published agreement and requires its unchecked
   acceptance checkbox. Email/password go to Supabase Auth. Confirmation returns
   to Smart Profile; password recovery uses the current site's callback URL.
   This preserves main's password-based Auth. The separate, unshipped teacher
   approval/password-plus-email-code broker is not activated by this branch.
2. Profile setup/edit reads and saves age, grade and five-digit ZIP using the
   verified `user_id`. Consent is recorded atomically by the onboarding/profile
   RPC, with a fresh explicit acceptance of the actual current document.
   A form bound to account A fails if account B signs in before submission.
3. Home links and category tabs browse the database without requiring login.
   List/detail queries use the same backend eligibility predicate. Hidden adult
   records do not enter minor/guest page content. Residency mismatches stay
   visible with a warning. Detail pages include costs, eligibility, deadlines,
   provider sources and validated HTTPS application links.
4. Calendar selections can be saved to an eligible user's private profile.
   Adjacent hours are stored as continuous ranges so longer sessions match.
   Clearing and saving removes saved availability. Guests retain device-only
   planning; account-backed calendars do not inherit the shared device copy.
5. Study-group forms create pending groups, join/leave, and close owned groups.
   Backend checks cover grades, future meetings, approval, removals and capacity.
   Exact meeting details and participants are rendered only when RLS grants
   access. Discovery exposes caller-specific ownership and member counts,
   without disclosing a creator's Auth UUID.
6. Students submit private program/group/member reports. Only trusted staff
   assignments can open the moderation queue, approve/hide groups, remove
   members or resolve reports. Metadata roles never grant staff access.
7. Consent withdrawal removes the private profile/availability, closes owned
   groups and ends memberships; it does not claim to delete the Auth account.

## Installation and release prerequisites

A read-only inspection on 2026-11-16 confirmed the connected project
`gonglerxcpepqqdlconz` has the seven-table profile subset, no profiles, and no
current published agreement. There are no existing preview database branches.

Review these additive migrations in order, without dropping existing objects:

1. `supabase/migrations/202611090001_smart_profile.sql`
2. `supabase/migrations/202611090002_catalog_and_groups.sql`
3. `supabase/migrations/202611160001_application_queries.sql`
4. `supabase/migrations/202611160002_strict_catalog_age.sql`

Migration 003 adds narrow account-access/group-summary projections and atomic
availability replacement. Migration 004 applies restrictive age guards to raw
program rows and dependent metadata, including requests from minor or
unknown-age staff. No migration creates accounts, publishes draft legal
wording, fabricates guardian approvals, assigns staff, or seeds fake programs.
Existing-object conflicts roll back and require deliberate reconciliation.
The migration guard refuses the separate verified-access broker rather than
silently weakening its policies.

Before a real release: publish the team's reviewed agreement; add verified,
accurate programs; assign genuine moderation staff; and establish the real
trusted guardian process for under-13 profiles. SQL receipts alone do not
implement guardian verification or establish legal compliance.

The Vercel API currently rejects the saved token for this project's scope.
GitHub-triggered feature previews can still be attempted independently. Figma
access and Vercel management access have not been claimed as repaired.

Main and production publication still require the user's two separate explicit
confirmations in `AGENTS.md`, after reviewing the exact release.

## Validation

Run the committed action/identity checks with:

```sh
node --test tests/mvp-actions.test.mjs
npm run lint
npm run build
```

Additional isolated PostgreSQL/RLS and browser integration evidence is kept in
`/workspace/reviews/connectphl-supabase-integration/`. Its synthetic HTTP/Auth
boundary exercises the actual app routes, SDK clients, server actions and real
PostgreSQL policies, but is not hosted Supabase Auth/PostgREST. It sends no emails
and uses no live student data. Hosted signup/email confirmation and a final
account/profile round trip remain necessary after an approved installation.
