# Lobby-first entry preview

The app root now redirects to `/home`, making the existing ConnectPHL welcome
lobby the first screen. Its category cards work without an account. Sign-in
and signup remain available from the lobby; sign-in provides a Back to welcome
link, and sign-out returns to the lobby. The journey guide now starts at Welcome
and treats account setup as an optional detour from discovery.

This is a feature-branch preview. Main, production routing, Supabase configuration
and the pending email/high-school-policy release are unchanged.

The supplied Figma Make reference is
`https://www.figma.com/make/M73XElrgK8bvOqhvdLN0Bi/Design-ConnectPHL-Home-Screen`.
It returns CONNECT 403 through this workspace's network, and no Figma connector
is available. This change reorders the existing lobby; it does not claim an
exact visual comparison or a recreation of that inaccessible design.

Validation: the optimized demo build serves successfully; all 33 existing unit
checks and lint pass. Ten local browser checks cover the root redirect, optional
account pages, signup eligibility fields and agreement, all three guest category
cards, sample sign-in/sign-out, preserved post-login destinations, phone width,
and guest navigation without JavaScript. No browser errors or Supabase Auth
requests occurred in these fixture-based checks. These checks do not certify
the inaccessible Figma reference or exercise live account changes.
