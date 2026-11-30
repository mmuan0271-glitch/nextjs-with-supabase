"use client";

import { isAuthError } from "@supabase/supabase-js";
import { useState, type FormEvent } from "react";
import { authEmailCallback, authEmailError } from "@/lib/auth/email";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { createClient } from "@/lib/supabase/client";

const neutralCodes = new Set([
  "email_already_confirmed",
  "email_exists",
  "user_already_exists",
  "user_not_found",
]);

export function ConfirmationResendForm({ nextHref }: { nextHref: string }) {
  const [pending, setPending] = useState(false);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (IS_MAIN_APP_TERMS_DEMO) return null;

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    setPending(true);
    setRequested(false);
    setError(null);

    try {
      const { error: authError } = await createClient().auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: authEmailCallback(window.location.origin, nextHref) },
      });
      if (authError) throw authError;
      setRequested(true);
    } catch (requestError) {
      if (isAuthError(requestError) && requestError.code && neutralCodes.has(requestError.code)) {
        setRequested(true);
      } else {
        setError(authEmailError(requestError));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="mt-6 rounded-2xl border border-[#9aabba] bg-[#f9f9f2] px-4 py-2">
      <summary className="cursor-pointer py-3 text-sm font-semibold text-[#022f40]">
        Resend confirmation email
      </summary>
      <form method="post" onSubmit={resend} aria-busy={pending} className="mt-2 space-y-3 pb-3">
        <div className="auth-field">
          <label className="auth-label" htmlFor="resend-email">Email used to sign up</label>
          <input
            className="auth-input"
            id="resend-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            required
            disabled={pending}
          />
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {requested && (
          <p className="text-sm leading-relaxed text-[#21465c]" role="status">
            If this address has an account waiting for confirmation, check your inbox and spam for a new link. Open the latest link in this browser.
          </p>
        )}
        <button type="submit" disabled={pending} className="min-h-11 w-full rounded-xl bg-[#022f40] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Requesting link…" : "Send a new link"}
        </button>
      </form>
    </details>
  );
}
