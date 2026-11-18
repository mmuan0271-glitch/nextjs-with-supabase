# Student homepage preview

The app opens `/home` first. The student homepage follows the three screenshots
provided on November 18: a cream canvas, teal wordmark/header, large student
greeting, global search and filters, category cards, and pastel featured cards.
The teacher homepage is a separate future screen. The original HomeScreen stays
available to the earlier combined-demo route.

The signed-in heading is “Welcome back, Student!”; guests see a neutral welcome
and Sign in/Create account links. Real sign-in state comes from verified
Supabase Auth, never local storage. The isolated preview uses sample accounts.

Search opens all categories and carries its query/filter through category tabs
and profile/auth detours. Featured cards use the same backend-authorized catalog
as discovery; they keep residency warnings and link to working detail pages or
public provider resources. Fictional fixture cards are labeled Sample. The
example program names in the screenshots are not verified live program records.

Bookmarks store only listing identifiers in sessionStorage, scoped to the
current account or guest session. They last in that tab; they do not sync across
devices or create database rows. Saved shows only currently available records.
Notifications has an honest empty state. Smart Profile, planner, study groups,
terms, and sign-out remain reachable from the student account menu and tools.

This is a feature-branch preview. Main, production, Supabase tables/settings,
and authentication emails are unchanged. The inaccessible Figma link was not
used to extract source; the supplied screenshots are the visual reference.

Validation: optimized preview build, lint, and all 33 existing unit checks pass.
Fourteen browser checks pass for guest/student entry, three category results,
global search and category/history continuity, filters/reset, details, tab-only
bookmark persistence/account isolation, menus, tools, and 390px/320px layouts.
No-JavaScript checks cover the visible guest shell and native URL handoff;
dynamic program results retain their existing JavaScript dependency. No browser
errors or real Auth requests occurred. Live accounts and services were not
modified by these checks.
