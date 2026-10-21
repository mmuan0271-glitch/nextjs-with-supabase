# ConnectPHL authentication setup

The app uses Supabase Auth for accounts, password hashes, session tokens, email
confirmation, and password recovery. The separate ConnectPHL profile database
proposal is not needed to create an Auth account. Nothing in this change applies
that schema or creates student profiles.

## Connect the deployment

In the existing Vercel project `nextjs-with-supabase`, set these environment
variables for each deployment environment that should support accounts:

- `NEXT_PUBLIC_SUPABASE_URL`: `https://gonglerxcpepqqdlconz.supabase.co`, if this is
  the Supabase project you intend to use.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the **publishable key** from that same
  Supabase project's Settings → API Keys. The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  is also supported as a fallback.

These are public browser connection settings. Never put a Supabase secret key,
service-role key, database password, Vercel token, or Supabase management token
into a `NEXT_PUBLIC_*` variable or commit them to GitHub. Browser settings are
baked into the Next.js build, so redeploy after changing them. Keep the current
production deployment in place until the new deployment is Ready.

In Supabase Authentication settings, enable email/password sign-up if required.
Set Site URL to your real production app URL, and add each trusted deployment's
exact `/auth/callback` URL to the redirect allowlist. For example, if the app's
production domain is still the one shown in the Vercel project:

```text
https://nextjs-with-supabase-seven-nu-84.vercel.app/auth/callback
```

Also allow `http://localhost:3000/auth/callback` for local development if needed.
Do not use an unrestricted redirect allowlist. A deployed preview must have its
own trusted callback URL and matching public connection settings.

## Confirmation and password recovery

The default Supabase email links redirect to `/auth/callback?next=/home` for
sign-up or `/auth/callback?next=/auth/update-password` for recovery. The callback
exchanges the PKCE code for a session and sets browser cookies. Open the email
link in the same browser/profile that requested it, because the PKCE verifier
is stored there. Request a fresh link if it expires or that browser state is lost.

If custom email templates use `TokenHash`, the app also supports:

```text
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
```

Only change templates deliberately; existing working templates need not be
replaced. Recovery confirmations default to the password update form. All
callback destinations must be local paths; off-site and encoded redirect escape
attempts are rejected. Callback responses are not cached.

Email-confirmation-enabled sign-up shows confirmation instructions until the
student verifies their email. If Supabase is explicitly configured to issue a
session immediately, sign-up instead opens `/home`. Rejected sign-ups stay on
the form. Supabase can obscure whether an email is already registered; the
confirmation page does not promise that an account or email was created.

Use Supabase's configured email delivery limits when testing. For public use,
configure your email delivery provider and abuse/rate-limit controls in Supabase
rather than disabling confirmation to work around delivery errors.

## Verify with a dedicated test account

After the connection settings are active in a Ready deployment:

1. Create an account using a dedicated adult/test email inbox you control.
2. If confirmation is enabled, open the fresh email link in the same browser.
3. Confirm `/home` displays `Signed in` and `Sign out`.
4. Reload `/home` and confirm the session is still recognized.
5. Sign out; verify that `/protected` redirects to `/auth/login`.
6. Sign back in using the same email/password. Invalid credentials must keep the
   user on the login form and show an error.
7. Use Forgot password, open the recovery email, set and confirm a new password,
   sign out, and sign in with the new password. The old password must fail.
8. Use Continue as guest in a private browser; categories remain accessible.

Local automated tests use an explicitly mocked Supabase provider and never
prove that the hosted project's settings, email delivery, or account creation
work. The release report distinguishes these from real hosted checks.

## Student privacy and remaining onboarding work

Account authentication does not implement age/grade/ZIP profiles, sensitive-data
consent, or guardian identity verification. The earlier database draft describes
those separate features. The selected under-13 guardian approval workflow must
be implemented before inviting children under 13 to register or collecting
their account/profile information. This release is not a claim of COPPA or other
legal compliance. No precise GPS data or additional profile fields are collected
by these authentication changes.

## Developer tools

The Supabase MCP server gives an authorized developer access to Supabase tools;
it does not configure the app's runtime connection. A Vercel token is only needed
for automated Vercel management, not for students to authenticate.
