# Calendar and agreement preview

Open `/preview/connectphl` on branch `demo/calendar-with-agreements`.

This combines the working weekly availability calendar with the Smart Profile
sample-agreement flow. The home, planner and profile footers link to a full
read-only **Terms & Privacy** page. The optional calendar-saving control also
links directly to its privacy explanation. Reading the terms does not accept
them. The unchecked acceptance box is required only for sample profile setup;
guest discovery and calendar use remain available without creating a profile.

The terms are sourced from one shared sample version in `lib/demo-agreement.ts`.
They include the proposed student-data practices and actual demo calendar
storage behavior. The copy remains a draft requiring team review, actual
contact information and retention/deletion rules before any live use.

Sample profile details and acceptance are held in a React provider only while
navigating the combined demo. They survive client-side navigation to the
calendar and back, but not a page reload. Guest mode, restarting, unchecking
acceptance, or clearing the sample profile removes that memory-only profile.
No Auth or Supabase profile/consent record is read, created or changed.

The calendar retains its existing optional device-only saving. Only timezone,
version and time slots are saved; age, grade, ZIP and agreement acceptance are
never written to browser storage. Calendar storage is independent of the sample
profile, so clearing a profile does not silently delete a deliberately saved
calendar. Users can remove that saved calendar through its own checkbox.
Unsaved calendar selections also remain in memory while navigating to terms
and back, so reading the privacy explanation does not discard a draft. A reload
still clears unsaved selections. Resetting a sample profile forces any cached
profile screen to discard its previous state before it can be reopened.

Every URL inside the combined demo stays under `/preview/connectphl`. The
request proxy bypasses account/session refresh for this exact route subtree,
and the home screen receives demo profile controls instead of live Auth UI.
The existing standalone planner and agreement demos remain available.

Nothing is merged to main or promoted to production. The user requires explicit
permission followed by a separate second confirmation before either action.
