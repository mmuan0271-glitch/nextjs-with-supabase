# Student and teacher sign-in preview

Open `/preview/student-teacher` on the preview deployment. This is an isolated,
interactive design proposal. The existing `/auth/login`, signup, and student
profile flows are unchanged.

The screen provides a keyboard-accessible Student / Teacher choice, matching
sign-in and create-account copy, a sample emailed access-code step, and guest
access to the existing category cards. The selected audience persists while
switching between the demo forms. Password visibility resets on a switch.
All demo credentials are fictional, read-only samples.

Sign-in and account creation both lead to a six-digit code screen. A visible
sample inbox supplies a code for that audience and attempt; it is generated in
the browser and never emailed. It expires after ten minutes, five wrong entries
disable verification until a resend, and a resend invalidates the previous
code. Successful verification consumes the attempt before proceeding. Leaving
the screen discards it. These checks demonstrate behavior, not authentication
security: the demo code is intentionally visible and stored only in memory.

Students then reach the category screen. Teachers reach **Approval pending**:
the user requires school or administrator approval in addition to confirmed
email. The separate **Preview approved teacher** control switches to a sample
approved view for review; it cannot approve a real account. Pending teachers can
also browse as guests. No approval request is submitted to a school.

The preview never creates a Supabase client, submits credentials, sends email,
sets an authentication session, stores an account type, or changes database
permissions. Its exact route returns from the request proxy before any Auth
client is created. Shared layout links remain inside the preview, and the
category screen receives demo controls instead of live account controls.
Reloading starts the demo over. No student age, grade, or ZIP is collected here.

Student and Teacher in this preview describe the proposed experience only.
Neither is a verified role. Teacher selection grants no access to student
profiles, staff functions, or moderation tools. A future approved implementation
must define teacher onboarding separately from student eligibility onboarding
and enforce any privileged teacher capabilities on the server. Real codes must
be issued and verified by a trusted backend with expiration, attempt limits,
single-use enforcement, and binding to the authenticated account and flow.
Teacher approval must be recorded by a trusted school/admin process, never a
student-selected role or self-approval button. Do not reuse the demo verifier
or approved-example control as production authorization.

This branch is for preview review only. Publishing it to main or production
requires the user's approval. No database migration is part of this change.
