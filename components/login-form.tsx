"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { PasswordField } from "@/components/connect/password-field";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({
  className,
  onCreateAccount,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & {
  onCreateAccount?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const errorId = error ? "login-error" : undefined;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      if (!data.session) {
        throw new Error("Sign-in could not be completed. Please try again.");
      }
      router.push("/home");
      router.refresh();
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("auth-form", className)} {...props}>
      <h1 id="login-heading" className="auth-heading" tabIndex={-1}>
        Sign In
      </h1>
      <p className="auth-intro">Welcome back. Your next step starts here.</p>
      <form onSubmit={handleLogin} method="post" aria-busy={isLoading}>
        <div className="auth-fields">
          <div className="auth-field">
            <label className="auth-label" htmlFor="login-email">
              Email
            </label>
            <input
              className="auth-input"
              id="login-email"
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
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            value={password}
            descriptionId={errorId}
            onChange={(e) => setPassword(e.target.value)}
            labelAction={
              <Link href="/auth/forgot-password" className="auth-link">
                Forgot password?
              </Link>
            }
          />
          {error && (
            <p id="login-error" className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="auth-primary" disabled={isLoading}>
            {isLoading ? "Signing in…" : "Sign In"}
          </button>
        </div>
        <p className="auth-switch">
          New to ConnectPHL?{" "}
          <Link
            href="/auth/sign-up"
            className="auth-link"
            onClick={onCreateAccount}
          >
            Create Account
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
