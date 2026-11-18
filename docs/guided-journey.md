# Guided student journey

The review branch keeps main and production unchanged. Its hosted preview uses
sample accounts/data; the connected Supabase mode is tested separately against
an isolated local PostgreSQL/Auth boundary.

## Main browsing path

1. **Welcome:** the app's root opens the public welcome lobby. Sign in or create
   an account from there when you want to save a profile or join a group.
2. **Choose a category:** Education, Opportunities, or Activities. A shortcut
   jumps directly to the cards on a phone.
3. **Explore programs:** switch category tabs, open a program, review its
   requirements, and return to results or choose another category.

The student homepage provides category cards and next-step tools. Other feature
pages retain their numbered guide. Profile setup, availability and study groups
have short instructions and explicit links back to browsing.
These optional tools never become a prerequisite for basic discovery.
Sign-in has a Back to welcome link, and signing out returns to the public lobby.

## Recovery and return behavior

- Sign-in accepts only known app destinations. Auth pages, callbacks, API paths,
  unknown pages and recursive profile returns cannot become sign-in targets.
  Recovery callbacks retain the explicit password-update destination.
- Signup, its Back to sign in link, terms, the email callback, and the signup
  success page preserve a valid program/group destination. Signing in replaces
  the gate in browser history instead of pushing another gate onto the stack.
- If an existing profile no longer has current consent/eligibility, profile
  setup automatically opens its review form. It does not offer a return into a
  profile-required group until access is valid. Missing agreements and guardian
  requirements retain a clear route to free browsing.
- Saving a connected profile removes edit mode and shows its next-step choices.
  Canceling an ordinary edit returns to the saved view and preserves context.
- Preview requests cover both headers and body with a 12-second deadline. A
  timeout releases the busy state, retains entered values, and explains how to
  recover. Writes never retry themselves: a response lost in transit does not
  prove a write failed.
- Connected actions taking longer than 12 seconds show a Home exit while the
  original request remains pending. This avoids encouraging duplicate writes.
  Leaving a task prevents its eventual success from pulling the student back.
  Preview profile/group/sign-out navigation similarly respects the current page.
- Unavailable pages have links to categories and programs. Runtime error pages
  offer Try again and the same exits without exposing raw errors.

## Verification

```sh
node --test tests/*.test.mjs
npm run lint
npm run build
```

The committed tests cover bounded return URLs, callback/recovery paths,
repeated signup/sign-in transitions, preview timeouts, malformed responses,
identity binding and mutation guards. Additional browser tests exercise the
actual page transitions, under-13 and full-group exits, failures, slow saves,
changed consent, missing agreements, and phone layouts. Evidence is kept in
`/workspace/reviews/connectphl-guided-journey/`.

These checks cover the implemented paths and known failure states. They do not
prove that every possible browser/network failure is impossible or verify
hosted Supabase email delivery. Live rollout still follows the existing
reviewed migration/data prerequisites and the two explicit release approvals
in `AGENTS.md`.
