# Agreement placement in Create Account

The current live `/auth/sign-up` form does not display the agreement. The prior
release put it inside the separate Smart Profile demo instead. This branch
corrects the demonstrated placement without silently changing real signup.

Open `/preview/connectphl/sign-up`. It uses the existing account-screen layout
and sample read-only credentials. An unchecked Terms & Privacy acceptance box
and document link appear between Confirm Password and Create demo account.
The button cannot continue without explicit acceptance. Viewing the document
alone does not accept it. Guest browsing remains available.

The demo calls no Auth endpoint and creates no real account, email, consent
receipt or database record. Acceptance is held in the combined-demo provider
only, bound to the sample document version, and passed into Smart Profile to
avoid requiring the same agreement twice. Reset, guest mode and reload clear it.
Only the calendar retains its separate optional device-saving behavior.

The real `/auth/sign-up` page and its Supabase flow are unchanged in this preview.
Publishing a real registration agreement still requires reviewed final text and
trusted versioned consent storage. Do not promote a sample checkbox as legal
consent. Main changes require permission followed by a separate second explicit
confirmation; earlier approvals were for the previous release only.
