# ConnectPHL account email setup

The Vercel deployment uses Supabase project `gonglerxcpepqqdlconz` for accounts.
Supabase Auth creates the user record and manages credentials. A student’s
Smart Profile is saved separately under the verified user ID after the student
accepts the current agreement and saves the form.

## Production connection

Use the project’s API URL `https://gonglerxcpepqqdlconz.supabase.co` as
`NEXT_PUBLIC_SUPABASE_URL` in Vercel. Use the publishable key from that same
project as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Rebuild the production app if
either value changes. SMTP passwords and Supabase secret keys are server
credentials and must stay out of public environment variables.

## Redirects and delivery

In Supabase **Authentication → URL Configuration**, set the Site URL to
`https://connectphilly.vercel.app`. Add the following redirect URL for sign-up,
confirmation resend, and password recovery:

```text
https://connectphilly.vercel.app/auth/callback?**
```

Keep existing redirect entries that are still in use. Match the origin where
the user initiated the email request because the browser’s sign-in verifier is
stored on that origin. The confirmation and reset templates should retain
Supabase’s `{{ .ConfirmationURL }}` link. The app accepts the existing
`/auth/callback` and `/auth/confirm` formats.

For delivery to students, configure a custom SMTP service in Supabase
**Authentication → Emails → SMTP Settings**. Use a sender address on a domain
verified with the chosen provider, sender name `ConnectPHL`, and the provider’s
host, port, username, and SMTP credential. Enter credentials in the dashboard
or secure environment settings. Disable click tracking on authentication links
if the provider rewrites them. Supabase’s built-in mailer is limited to project
team addresses and is intended for testing.

## Verify after approval

1. Create an account on the Vercel app using a team-controlled test inbox.
2. Confirm that the message arrives and that its link returns to ConnectPHL
   in the browser used for signup. If needed, request a new message on
   **Check your email**.
3. Confirm the account under **Authentication → Users** in Supabase. Sign in,
   save a test Smart Profile, and verify its matching `user_id` in `profiles`.
4. Request a reset email and verify the link opens the password update screen.

Local browser tests use a synthetic inbox and database. Public delivery and
the current hosted SMTP configuration require dashboard access to verify.

- [Supabase Authentication users](https://supabase.com/dashboard/project/gonglerxcpepqqdlconz/auth/users)
- [Supabase redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)
