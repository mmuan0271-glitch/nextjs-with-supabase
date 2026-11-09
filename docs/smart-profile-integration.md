# Smart Profile integration prepared for review

`lib/profiles/repository.ts` is a server-only Supabase adapter for a future real
release. It is independent of the unshipped teacher/email-code broker. Pass a
fresh per-request **user** client, never an admin/service-role client.

- `loadSmartProfile(client)` validates the account with `auth.getUser()`, reads
  only that account's private profile, and loads the current published agreement.
- `saveSmartProfile(client, input, "create" | "update", { expectedUserId })` accepts only age, grade,
  a five-digit ZIP string, agreement ID and explicit acceptance. A form/URL cannot
  supply `user_id`. Saving validates the exact access token, pins that token to
  both the agreement read and write RPC, and checks that the saved row belongs
  to that verified account and matches the submitted values. The required
  `expectedUserId` must come from the trusted server-bound account context that
  rendered the form. A missing or mismatched precondition fails before any
  agreement read or write RPC. It never supplies row ownership or an RPC actor.
- There is no sample-agreement fallback, fabricated guardian approval, direct
  profile insert, service-role browser key, profile in Auth metadata, or private
  profile data in URLs/browser storage. Bind the original account ID into the
  server action (or integrity-protected server session context); do not copy an
  arbitrary hidden input or request field into `expectedUserId`. A separate tab
  signing in as a different account cannot submit the previous account's form.

Input shape: `{ age: 16, gradeLevel: 10, zipCode: "19104", agreementId:
"<current-published-document-uuid>", acceptSensitiveTerms: true }`.

## Narrow database upgrade

Review `supabase/migrations/202611090001_smart_profile.sql` before any approved
installation. It targets the existing seven-table profile subset and does not
reinstall the full MVP baseline, drop data, create real users, seed legal terms,
or apply itself remotely. Reapplying it is supported on that known subset.

The upgrade preserves the seven-argument `complete_onboarding` signature but
makes it **create-only**. Existing rows must use the new five-argument
`update_profile` RPC with current agreement acceptance. Updating age/grade/ZIP
preserves optional GPA and interests. Consent and profile writes are atomic.
Students can read their own profile/receipts and cannot write these tables
directly. Guardian approvals and staff authority remain trusted-service/SQL-only.
Under-13 creation and edits require an active existing trusted guardian receipt;
the database is not a guardian identity-verification service.

The migration deliberately stops if the separate verified-access broker is
already installed, so this simpler adapter cannot overwrite its protections.
For a project with other custom profile functions, column grants or policies,
review those customizations before applying; this is not a universal installer.

## Current limits

Read-only inspection of the connected project found no current published
agreement. The team must provide reviewed final wording, support contact, and
retention/deletion terms before real onboarding can succeed. Runtime own-profile
saving uses the publishable key plus the user's verified session; management or
service-role tokens are not required by this adapter. Installing a migration or
publishing legal content is a separate explicitly approved live action.

The interactive preview uses isolated sample data, not this production adapter
against real youth accounts. Local SQL/RLS and SDK boundary tests use synthetic
users, agreements and guardian receipts only. Nothing here proves that a live
migration was installed, provides real guardian verification, or claims legal
compliance. The user's two separate approvals remain required for main/live
changes.
