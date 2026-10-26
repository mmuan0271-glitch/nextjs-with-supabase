# Account creation and student profiles

New visitors can select **Create account** directly on `/auth/login`. This uses
the same Supabase Auth implementation as `/auth/sign-up`; passwords are sent
only to Supabase Auth. Guest category access remains available.

## Flow

1. Create an email/password account. With email confirmation enabled, show the
   confirmation screen. A signup response without a session never writes a
   student record, even if it contains a user ID.
2. Exchange the confirmation code through `/auth/callback`, then open
   `/auth/onboarding`. A provider-issued immediate session takes the same route.
3. The server validates the current user before reading their own profile.
   An existing profile shows a saved summary; it is not overwritten by visiting
   this page. The home screen's **My profile** link opens the same page.
4. New profiles load the current published agreement from `consent_documents`.
   The form collects age, grade, and a five-digit ZIP string. Agreement acceptance
   starts unchecked. No placeholder agreement is supplied by the app.
5. On submission, validate the current account again and call
   `complete_onboarding`. The function derives the owner from `auth.uid()` and
   atomically saves `profiles.user_id` and the consent receipt. No actor ID is
   accepted from an input, URL, or client-supplied RPC argument.
6. Only a successful profile response for that verified account opens `/home`.
   Failed validation, missing setup, expired sessions, and missing guardian
   approval do not display a successful save.

The form is bound to the account validated when its page opened. A detected
account switch clears the draft and requires a reload. Each save uses the same
verified access token for the identity check and RPC, so a concurrent switch in
another tab cannot change the owner of that in-flight write.

`profiles` is the account-linked student table in the supplied PRD schema. A
`post` table is not defined there. Passwords, password hashes, Auth tokens, and
duplicate email directories are not stored in profiles.

## Database dependency

The required baseline is
[`202610190001_connectphl_mvp.sql`](../supabase/migrations/202610190001_connectphl_mvp.sql).
It is included unchanged from the reviewed database proposal and has not been
applied by this code change. Use a fresh development Supabase database first;
existing app objects require a migration planned around them.

The app needs `profiles`, `consent_documents`, `user_consents`, and the
`complete_onboarding` function with the grants and RLS in that migration.
Publish the team's actual reviewed sensitive-data agreement with
`current_for_onboarding = true` and a nonfuture publication time. Assign trusted
staff and guardian approval records only through the approved operational
process. Do not use a service-role key in the browser or weaken RLS to make a
failed submission succeed.

If tables or the current agreement are unavailable, the page displays a retry
and guest path without collecting or pretending to save a profile. Email/password
accounts can already exist independently in Supabase Auth.

## Limits

This is initial profile creation, not a profile editor, catalog integration, or
guardian identity-verification service. The backend rejects under-13 profile
creation without an active trusted approval. A process that obtains guardian
approval before collecting a child's account information still needs separate
implementation; the app does not claim legal compliance.

The implementation deliberately does not save profile drafts in localStorage,
Auth user metadata, or confirmation URLs. Students enter their profile after
email confirmation. Existing Auth accounts can reach the form through **My
profile**; normal sign-in still opens the category screen.

The deployed Supabase project, agreement content, and live account/profile
round trip must be verified separately from local tests. The schema file alone
does not establish that it has been installed in the project used by the app.
