"use client";

import { cn } from "@/lib/utils";
import { PasswordField } from "@/components/connect/password-field";
import { useMainAppDemo } from "@/components/connect/main-app-demo";
import { IS_MAIN_APP_TERMS_DEMO, SAMPLE_EMAIL, SAMPLE_PASSWORD } from "@/lib/main-app-demo";
import { SupabaseLoginForm } from "./connect/supabase-login-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { accountHref } from "@/lib/auth/journey";

export function LoginForm({ nextHref, ...props }: React.ComponentPropsWithoutRef<"div"> & { nextHref?: string }) {
  return IS_MAIN_APP_TERMS_DEMO ? <DemoLoginForm nextHref={nextHref} {...props} /> : <SupabaseLoginForm nextHref={nextHref} {...props} />;
}

function DemoLoginForm({
  nextHref = "/home",
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & { nextHref?: string }) {
  const demo = useMainAppDemo();
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demo.ready) return;
    demo.signIn();
    router.replace(nextHref);
  };

  return (
    <div className={cn("auth-form", className)} {...props}>
      <h1 className="auth-heading">Sign In</h1>
      <p className="auth-intro">Welcome back. Your next step starts here.</p>
      <p className="auth-demo-note">Use the provided sample account to try the preview. No real sign-in takes place.</p>
      <form onSubmit={handleLogin} method="post">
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
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              required
              value={SAMPLE_EMAIL}
              readOnly
            />
          </div>
          <PasswordField
            id="login-password"
            label="Password"
            name="password"
            autoComplete="off"
            value={SAMPLE_PASSWORD}
            readOnly
            onChange={() => {}}
            labelAction={
              <Link href="/auth/forgot-password" className="auth-link">
                Forgot password?
              </Link>
            }
          />
          <button type="submit" className="auth-primary" disabled={!demo.ready}>
            Sign In
          </button>
        </div>
        <p className="auth-switch">
          New to ConnectPHL?{" "}
          <Link href={accountHref("sign-up", nextHref)} className="auth-link">
            Create Account
          </Link>
        </p>
        <p className="auth-guest">
          <Link href="/home" className="auth-guest-link" onClick={async event => { event.preventDefault(); if (await demo.signOut()) router.push("/home"); }}>
            Continue as guest
          </Link>
        </p>
      </form>
    </div>
  );
}
