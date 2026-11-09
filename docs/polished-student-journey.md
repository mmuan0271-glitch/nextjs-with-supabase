# Student journey polish preview

This continues the six-feature preview from `30c0592` on a separate branch.
It preserves the fictional data, API permissions, and live-release limits in
[`mvp-preview.md`](mvp-preview.md). Main and production remain untouched.

## Navigation and next steps

- One five-item navigation connects Home, Explore, My week, Study groups, and
  Profile. The active page is marked. Desktop navigation sticks at the top;
  phones use a fixed bottom bar with content and safe-area spacing.
- Saving a profile opens a clear next-step screen with shortcuts to programs,
  the calendar, study groups, and each individual category. Profile setup links
  back into the app rather than returning students to sign-in.
- The last visited program category is remembered in the current app session.
  Explore and the calendar's program action return to that category. This
  preference is memory-only; it does not store student data.
- Program and study-group entry points carry an allowlisted `next` destination
  into profile setup. Students can return to the category, program, calendar,
  group, or creation form they were using. Profile setup never automatically
  joins a group, submits a report, or grants staff authority.
- Profile editing requires explicit draft acceptance again. Canceling discards
  unsaved sample choices. Reading the agreement opens a separate tab, preserving
  the sample selection without accepting the checkbox.
- Calendar drafts survive the profile detour. Exploring programs after planning
  is a direct action, with no claim of automatic schedule matching.
- Group details explain full, closed, removed, or out-of-grade states before a
  user attempts to join, and provide alternatives for continuing the journey.
- Terms pages have a return link for their originating feature. Signup retains
  its Create Account return path. Moderator tools live in secondary preview
  controls rather than the primary student navigation.

## Technical boundaries

`lib/journey.ts` canonicalizes known return routes and discards external,
recursive, auth, and unknown destinations. Return context is never identity,
age, ZIP, membership, or authorization input. The existing server-side program
filter and group/report permissions remain authoritative within the preview.

Only the navigation's URL hook sits under a Suspense boundary, so the provider
and page content hydrate normally on direct links and client navigation. The
dynamic interactive preview requires JavaScript; profile submission stays
disabled without it. Existing public category URLs remain normal links.

No Supabase migration, real account, legal agreement publication, program
application, or live deployment is performed. The user still requires permission
followed by a separate second confirmation before any main/production change.
