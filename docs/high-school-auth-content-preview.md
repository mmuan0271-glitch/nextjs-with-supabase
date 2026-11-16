# High-school registration, ConnectPHL emails and discovery preview

Branch: `feature/high-school-auth-content-preview`, based on main `02287dd`.
Main, the live Supabase project and email templates are unchanged by this draft.

The user confirmed ages **13–19** and grades **9–12** for new public student accounts. This replaces the earlier middle-school/under-13 direction. Existing Auth accounts are not deleted or automatically reclassified. Teacher approval and password-plus-email-code login remain a separate, unshipped request; neither a client role label nor this age hook grants teacher/moderator access.

## Review the app

Open `/preview/updates` on the separate feature preview. It links to signup, thirteen email designs, Smart Profile preferences, program/resource browsing, the planner and study groups. The email gallery is unavailable in real production mode. No real emails or accounts are created by the preview.

Vercel preview deployments always use isolated demo mode, even if a shared public mode variable says `supabase`. Connected integration tests run locally with an explicit mode; production keeps real Auth. Preview writes are limited to explicitly allowlisted, browser-local fixture routes.

Signup asks for age and grade before credentials are submitted. The SQL draft adds matching profile constraints and a Supabase Before User Created hook. The hook rejects omitted, malformed or out-of-range eligibility, including direct API requests that bypass the form. These are self-reported details, not verified school attendance or age. The hook must be configured in Supabase separately; merely merging a SQL file does not enable it.

Supabase Auth retains initial registration age/grade metadata. Private Smart Profile fields remain authoritative for program matching. The revised candidate agreement explicitly describes this and the optional interests/goal/GPA data. Existing out-of-range profiles cause the migration to stop; do not delete or rewrite student records to force it through.

## Email changes

`lib/auth/email-templates.ts` generates all thirteen subject/body pairs. Run `node scripts/build-auth-email-settings.mjs` to regenerate `supabase/release/auth-email-settings.review.json`. Secure action links retain `{{ .ConfirmationURL }}`; code emails retain `{{ .Token }}`. The token is not placed in the subject. HTML has no scripts, tracking images or external fonts. Samples use an inert fragment link and a fake code.

This JSON changes subjects/body only. It does not enable notification types, sign-in methods, MFA, custom SMTP or per-login codes. Supabase's shared sender is currently used. A branded From address requires a verified sender domain/SMTP configuration; these templates do not establish sender identity or make impersonation impossible.

## Discovery and Smart Profile

The preview adds nine public provider-resource links, alongside labeled fictional programs. College Board SAT/AP/BigFuture links are included. Provider pages were blocked by workspace networking, so current availability, fees, account terms and enrollment were not verified here. They are not published as verified production program records. No scholarship, admission place, deadline, partnership, fee or local program session is invented.

Connected mode includes these general public study links too, maintained in
`lib/study-resources.ts` and reviewed with the app code. It labels them as external
resources, includes them in search/interest filtering, and omits duplicates of
existing catalog application URLs. Supabase program records retain their backend
eligibility checks. Publishing these links does not seed a program placement or
require a fake provider/group record in the database.

Six fictional study groups can be tried in the isolated preview, and eight reusable group-topic starters prefill real creation fields. Topic starters are not existing meetings. Connected mode still requires a real eligible host, future meeting details and staff approval before a group can be joined. No fake production group/member rows are seeded.

Preferences add interests, a main goal and optional GPA. Private atomic saves require the verified actor and current explicit consent. Program options can be searched, filtered by shared interests/availability, and ordered by interest overlap. Guests keep basic browsing. Eligibility is applied before records reach client-side filtering. The connected calendar uses stored program sessions; none currently exist in the live catalog.

## Before any production release

The user's two separate main/production approvals remain required in `AGENTS.md`.

1. Recheck current main, database shape, existing profiles, primary domain and Auth settings. Back up current main.
2. Review both new additive SQL migrations and the revised agreement. Install only after approval. Never reset the database or fabricate a guardian/staff/user record.
3. Publish the approved new agreement version atomically, preserving old receipts/content and moving the current-document flag. Do not substitute demo wording.
4. Reconcile the actual canonical site and callback allowlist. The old domain currently redirects to `connectphilly.vercel.app`, while Supabase still names the old origin. The review JSON is a candidate; preserve any legitimate settings added meanwhile.
5. Coordinate signup activation with the new frontend and Before User Created hook, so old registration forms do not silently bypass the new policy. Re-read settings after enabling the hook; verify omission/out-of-range failures. Do not create a real student solely for a test or delete existing accounts.
6. Apply reviewed email subjects/bodies without changing SMTP or toggling unused notifications. Verify a real owner-controlled confirmation/recovery email after publication; never ask for a password or token.
7. Reconcile catalog additions against existing records by source/provider rather than duplicating resources. Verify provider information before publication. This branch seeds no production groups or catalog content.

Source main audit: `/workspace/reviews/connectphl-prd-current-20261116/ConnectPHL-PRD-review.md`.

## Verification

The optimized demo and connected builds pass TypeScript. All 33 committed tests,
14 isolated PostgreSQL policy/preferences checks, 10 interactive demo checks and
23 connected-code browser checks pass. Connected tests use a local PostgreSQL
database and synthetic Auth boundary; the registration hook runs against signup
metadata before a synthetic account is inserted. No live accounts or emails are
created. Screenshots/evidence are in
`/workspace/reviews/connectphl-high-school-preview/`.

Official freeCodeCamp and Scratch GitHub documentation was read and confirms the
public learning/creative platforms. College Board website requests remain
blocked by the workspace network; its links are proposed resource links with
provider requirements to check, not verified local enrollment opportunities.
