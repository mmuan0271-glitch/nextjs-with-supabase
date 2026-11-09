# ConnectPHL MVP feature preview

This branch continues the signup-themed homepage preview. It is an isolated
review copy; main, production, and the live Supabase schema have not changed.

## What can be tried

1. `/profile`: explicitly accept the draft agreement, choose a fictional student
   profile, save it for this browser, reload it, edit it, or remove it. An under-13
   selection cannot create a profile or grant guardian approval. This demo never
   collects actual age, grade, ZIP, email, or password; fields show fixture data.
2. `/home`: every category card opens its matching tab at `/programs`. Education,
   Opportunities, and Activities are all available to guests. Tabs change the
   displayed sample records, and each record has a detail page with cost,
   requirements, schedule, deadline, and application information. Fictional
   listings do not accept applications or payments.
3. Lists and detail requests share a server-only eligibility predicate. Unknown
   guests and minor fixtures cannot receive adult-only record metadata through a
   direct URL or age query parameter. Restricted ZIPs receive prominent warnings.
4. Editing a sample profile changes subsequent matching results. The profile
   cookie is HTTP-only, expires after an hour, and sign-out/guest entry clears it.
5. `/study-groups`: create, join, leave, and close sample study groups. New groups
   wait for approval. Server handlers validate grade, future time, capacity, and
   ownership; the rendered meeting details are limited to members/moderators.
6. Report fictional programs/groups/members, switch to the clearly named sample
   moderator profile, and review the queue at `/moderation`. Approve/hide groups,
   remove members, and resolve/dismiss reports. Students cannot call moderator
   actions. Selecting a moderator fixture does not approve any real teacher.

The calendar remains available at `/planner`. All screens use the existing
cream/slate ConnectPHL assets and typography. Start at `/home` or follow the
sample signup → Smart Profile → category flow at `/auth/sign-up`.

## Demo storage and authority

The preview selector and compressed workspace cookies hold public fictional
fixture state, not authenticated Supabase identities. The workspace is limited
to this browser, is not shared between real students, expires in one hour, and
has bounded group/report sizes. Cookies can be manually forged, decoded, or
overwritten; simultaneous edits can lose an update. Do not use personal content
or treat the demo cookies as production authorization, privacy, or persistence.
The SQL implementation below is required for real multi-user authorization.

All mutation routes are limited to the demo API and check Origin, Host, scheme,
and cross-site request metadata. Other account/database mutations stay disabled.
No production Supabase client, actual email, live account, or application is used.

## Real database implementation prepared separately

- `supabase/migrations/202611090001_smart_profile.sql`: upgrades the existing
  seven-table subset with verified-owner onboarding/editing, atomic consent and
  trusted guardian checks. See `smart-profile-integration.md`.
- `supabase/migrations/202611090002_catalog_and_groups.sql`: adds catalog,
  server-enforced eligibility, study groups, private details, reports and trusted
  moderation. See `mvp-supabase-integration.md`.
- `lib/profiles/*` and `lib/mvp/*`: real Supabase repositories verified against
  SDK fixtures. SQL was exercised on an isolated PostgreSQL engine with synthetic
  users and data. The production adapters are deliberately not activated in the
  fictional preview.

These files do not apply themselves. Real rollout still needs reviewed published
agreement content, curated verified program records/application URLs, a real
guardian-verification process for under-13 profiles, production UI integration,
and an authenticated end-to-end check after the approved migration. A terms page
already exists, but its draft wording is not a published consent document.

Do not merge the entire demo harness as a production authentication system.
The user requires permission followed by a separate second confirmation before
any main mutation or production publication. No such release is performed here.
