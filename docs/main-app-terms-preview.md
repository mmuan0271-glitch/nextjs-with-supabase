# Signup agreement in a copy of main

Historical preview notes for the earlier commit described below. For the current
integrated flow and storage/security limits, see [MVP preview](mvp-preview.md).

This disposable preview branch is based on main `763de2a`. It shows the proposed
Terms & Privacy panel inside the normal `/auth/sign-up` form, after Confirm
Password and before Create Account. The checkbox starts unchecked. Reading the
linked `/terms` page does not accept the agreement. Guest browsing stays free.

Use `/auth/login`, `/auth/sign-up`, `/home`, and `/planner` to review the existing
app layout and weekly calendar. Sample signup succeeds only after acceptance.
Agreement choice and sample sign-in are held in React memory; reload clears them.
The calendar keeps its existing optional device-saving behavior. Calendar
saving stores only time slots, never account details or agreement choices.

## Preview isolation

This branch deliberately simulates signup, login, logout, and password recovery
with readonly sample credentials. The root layout displays a preview banner.
Both Supabase client factories reject real account access. The proxy skips
session refresh, blocks mutation requests, and redirects callback, confirmation,
password-update, and protected routes. No real account is created, email sent,
consent receipt written, database changed, or real session signed out.

Do not merge this whole branch as a production authentication implementation.
For a future approved release, transfer the agreement UI into the real signup
flow and implement authoritative consent receipts against reviewed, published
agreement content. The sample wording still needs the team's review, a support
contact, and final retention/deletion rules. This does not implement guardian
verification or establish legal compliance.

Main and production are unchanged. The user's two separate confirmations are
required before any future change to main or production publication.
