"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { PasswordField } from "@/components/connect/password-field";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignUpForm({
  className,
  onSignIn,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & {
  onSignIn?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const errorId = error ? "signup-error" : undefined;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Use a password with at least 6 characters.");
      setIsLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/auth/onboarding`,
        },
      });
      if (error) throw error;
      if (data.session) {
        router.push("/auth/onboarding");
        router.refresh();
      } else {
        router.push("/auth/sign-up-success");
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("auth-form", className)} {...props}>
      <h1 id="signup-heading" className="auth-heading" tabIndex={-1}>
        Create Account
      </h1>
      <p className="auth-intro">
        Join ConnectPHL and discover what’s possible.
      </p>
      <form onSubmit={handleSignUp} method="post" aria-busy={isLoading}>
        <div className="auth-fields">
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-email">
              Email
            </label>
            <input
              className="auth-input"
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              required
              value={email}
              aria-describedby={errorId}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <PasswordField
            id="signup-password"
            label="Password"
            name="password"
            autoComplete="new-password"
            value={password}
            descriptionId={errorId}
            invalid={error === "Use a password with at least 6 characters."}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PasswordField
            id="signup-confirm-password"
            label="Confirm Password"
            name="confirm-password"
            autoComplete="new-password"
            value={repeatPassword}
            descriptionId={errorId}
            invalid={error === "Passwords do not match"}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
          {error && (
            <p id="signup-error" className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="auth-primary" disabled={isLoading}>
            {isLoading ? "Creating account…" : "Create Account"}
          </button>
        </div>
        <p className="auth-switch">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="auth-link"
            onClick={onSignIn}
          >
            Sign In
          </Link>
        </p>
        <p className="auth-guest">
          <Link href="/home" className="auth-guest-link">
            Continue as guest
          </Link>
        </p>
      </form>
    </div>
  );
}
