# Production release review — final confirmation pending

Main and the live database are unchanged. The proposed release is prepared on
`release/production-guided-mvp`, based on the reviewed student-journey preview.
The current production commit is `763de2abdd02c9d046e20f8bcb38156692ac74e0`.

## Release corrections

The preview defaults to sample authentication. Merging that default into main
would disable real accounts. `next.config.ts` now selects real Supabase mode for
Vercel production and binds that choice into both server and browser bundles.
A stale demo environment variable cannot override production Auth. Feature
previews/local development retain their isolated default. Public Supabase URL
and publishable/anon key configuration remains required.

The GitHub-triggered deployment route works. The saved Vercel API token still
returns a project-scope 403, so direct Vercel management has not been claimed as
available. This production mode correction does not require changing that token.

The fourth migration adds restrictive age guards to program rows and dependent
metadata. Moderator authority is not treated as adult eligibility: minor or
unknown-age staff cannot bypass the 18+ restriction through raw table access.

## Read-only preflight findings

The inspected Supabase project is `gonglerxcpepqqdlconz`. It has the existing
seven-table profile/consent subset, zero student profiles/consents, zero staff
assignments, zero guardian approvals, and no published current agreement. It
has no catalog or study-group tables. Auth signup/email confirmation remain
enabled and its Site URL is the correct production domain.

The existing redirect allowlist names the password-recovery callback. The
proposed Auth settings patch preserves that entry and adds only the production
origin's `/auth/callback**` prefix for the new signup/profile return contexts.
No wildcard for unrelated hosts is proposed.

## Intended production actions, after the separate final confirmation

1. Recheck main's expected commit, installed objects, and configuration.
2. Apply the four additive migrations atomically. Preserve all Auth users,
   existing profile/consent data and operator records. Existing-object conflicts
   roll the entire upgrade back; do not drop objects or reset the database.
3. After explicit approval, publish the versioned candidate agreement at
   `supabase/release/sensitive-data-agreement.md`, assign the existing confirmed
   account `mmuan0271@launchpadphilly.org` as moderator, and publish the three
   reviewed starter resources in `supabase/release/starter-catalog.json`. The
   account was matched to the repository owner’s public commit email and the
   project’s confirmed Auth account; its role/contact assignment still needs
   explicit approval. Never use sample identities or metadata roles.
   The prepared execution SQL combines steps 2 and 3 in one transaction, so a
   failed account/content validation also rolls back the schema upgrade.
4. Apply the restricted callback allowlist update.
5. Merge the checked release into main and let GitHub/Vercel deploy production.
6. Check production readiness, editable real Auth forms, guest access through
   all three categories, account/profile ownership, and available navigation.
   Hosted inbox delivery still needs an email the owner controls.

The starter catalog contains one real online resource per category: Khan Academy
learning/practice, contributing a Hack Club workshop, and Chrome Music Lab music
experiments. These are public resources/community volunteering, not invented
scholarships or local enrollment placements. No deadline, fixed session, GPA or
residency condition is fabricated. Official source repositories were read; direct
provider website access is blocked by the cloud network, so third-party website
availability and enrollment processes have not been tested. Review source details
in `supabase/release/README.md` before approving publication.

Under-13 profiles remain blocked without an independently verified guardian
receipt. SQL receipt storage is not a guardian-verification service or proof of
legal compliance. The separate teacher/password-plus-email-code broker is not
part of this reviewed branch and will not be silently installed.

If the frontend deployment fails, keep/restore the previous working production
version. Do not delete new tables or user data as an automatic rollback. Never
remove Vercel protection or weaken Supabase RLS to make a check pass.

## Candidate agreement and contact — review only, not published

Read `supabase/release/sensitive-data-agreement.md`. The proposed version is
`connectphl-2026-11-16-v1`; the proposed public support/moderator contact is
`mmuan0271@launchpadphilly.org`. No agreement has been published and no account
has been granted a staff role. The candidate states the actual implemented
profile/withdrawal behavior and clearly explains retained records, external
provider rules, and the lack of an automated guardian-verification service.
It is separate from the sample `demo-v1` document and must be explicitly approved
as part of the final release. It does not claim SQL alone establishes legal
compliance. Operator privacy requests and guardian-verification procedures need
real human handling through the approved contact.

## Verification evidence

The production build, lint and all 24 committed action/routing/mode tests pass.
The installed-schema PostgreSQL checks pass all 32 cases, including unknown-age,
minor and adult staff access and immediate revocation after consent withdrawal.
Both atomic-upgrade cases and all four release-publication cases pass. The exact
candidate agreement, three reviewed resources, private profile save, moderator
assignment and phone layout pass six production-mode browser checks with no
browser errors. Earlier connected-flow checks pass all 22 cases, covering
signup/callback context, retry and slow-save exits, profile edits, eligibility,
calendar matching, groups and reporting.
The complete combined transaction also passes both successful installation and
late-validation rollback checks.

These are local production-build and PostgreSQL tests using synthetic accounts
and a synthetic Auth/PostgREST HTTP boundary. They do not test hosted inbox
delivery or third-party provider enrollment. A hosted check follows approval.

Run `node --test tests/*.test.mjs`, `npm run lint`, and the production build.
The installed live schema's definitions, RLS, grants and functions were cloned
locally without Auth/student rows to test the additive upgrade. Evidence and
review-only SQL/Auth configuration artifacts are under
`/workspace/reviews/connectphl-live-release/`. These are not approval to apply
anything to production.

The separate second confirmation in `AGENTS.md` remains required after this
release review, including approval of the exact contact, agreement and catalog.
A response to an email-information question is not the final release approval.
