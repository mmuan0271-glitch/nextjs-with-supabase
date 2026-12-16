"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  meetsSignupPasswordRequirements,
  PasswordField,
  SIGNUP_PASSWORD_PLACEHOLDER,
  SIGNUP_PASSWORD_REQUIREMENTS_ERROR,
} from "@/components/connect/password-field";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SensitiveAgreement } from "@/lib/profiles/repository";
import styles from "./signup-consent-demo.module.css";
import { accountHref, SIGNUP_TERMS_URL } from "@/lib/auth/journey";
import { AgreementBody } from "./agreement-body";
import { StudentRegistrationFields } from "./student-registration-fields";
import { HIGH_SCHOOL_DATA_AGREEMENT_VERSION, isEligibleStudent, STUDENT_ELIGIBILITY_MESSAGE } from "@/lib/auth/student-eligibility";

export function SupabaseSignUpForm({
  agreement,
  nextHref = "/profile",
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & { agreement: SensitiveAgreement | null; nextHref?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");
  const router = useRouter();
  const errorId = error ? "signup-error" : undefined;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    if (!isEligibleStudent(Number(age), Number(grade))) {
      setError(STUDENT_ELIGIBILITY_MESSAGE);
      setIsLoading(false);
      return;
    }

    if (!agreement || !accepted) {
      setError("Read and accept the published sensitive-data agreement before creating an account.");
      setIsLoading(false);
      return;
    }

    if (!meetsSignupPasswordRequirements(password)) {
      setError(SIGNUP_PASSWORD_REQUIREMENTS_ERROR);
      setIsLoading(false);
      return;
    }

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: agreement.version === HIGH_SCHOOL_DATA_AGREEMENT_VERSION
            ? { connectphl_age: Number(age), connectphl_grade_level: Number(grade) }
            : undefined,
          emailRedirectTo: `${window.location.origin}/auth/callback?${new URLSearchParams({ next: nextHref })}`,
        },
      });
      if (error) throw error;
      if (data.session) {
        router.replace(nextHref);
        router.refresh();
      } else {
        router.replace(`/auth/sign-up-success?${new URLSearchParams({ next: nextHref })}`);
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("auth-form", className)} {...props}>
      <h1 className="auth-heading">Create Account</h1>
      <p className="auth-intro">
        Join ConnectPHL and discover what’s possible.
      </p>
      <p className="auth-demo-note">After confirming your email, complete your Smart Profile and read the sensitive-data agreement. <Link href="/terms?from=signup" target="_blank" rel="noreferrer" className="auth-link" aria-label="Terms & Privacy, opens in a new tab">Terms &amp; Privacy</Link></p>
      <form method="post" onSubmit={handleSignUp} aria-busy={isLoading}>
        <div className="auth-fields">
          <StudentRegistrationFields age={age} grade={grade} onAgeChange={setAge} onGradeChange={setGrade} />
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
            placeholder={SIGNUP_PASSWORD_PLACEHOLDER}
            value={password}
            showSignupRequirements
            descriptionId={errorId}
            invalid={error === SIGNUP_PASSWORD_REQUIREMENTS_ERROR}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error === SIGNUP_PASSWORD_REQUIREMENTS_ERROR) setError(null);
            }}
          />
          <PasswordField
            id="signup-confirm-password"
            label="Confirm Password"
            name="confirm-password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={repeatPassword}
            descriptionId={errorId}
            invalid={error === "Passwords do not match"}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
          <section className={styles.agreement} aria-label="Terms and privacy agreement">
            <h2>
              <a href={SIGNUP_TERMS_URL} target="_blank" rel="noreferrer" className="auth-link underline underline-offset-4"
                aria-label="Terms & Privacy, opens in a new tab">
                Terms &amp; Privacy
              </a>
            </h2>
            {agreement ? <>
              <details><summary>{agreement.title} · {agreement.version}</summary><AgreementBody title={agreement.title} body={agreement.body} /></details>
              <label className={styles.acceptance}><input type="checkbox" name="acceptSensitiveTerms" required checked={accepted} onChange={event => setAccepted(event.target.checked)} />I have read and agree to this sensitive-data agreement.</label>
              <p className={styles.hint}>You’ll confirm the current agreement when saving your private Smart Profile.</p>
            </> : <p role="status">Account creation will open when ConnectPHL publishes its sensitive-data agreement. You can still browse as a guest.</p>}
          </section>
          {error && (
            <p id="signup-error" className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="auth-primary" disabled={isLoading || !agreement}>
            {isLoading ? "Creating account…" : "Create Account"}
          </button>
        </div>
        <p className="auth-switch">
          Already have an account?{" "}
          <Link href={accountHref("login", nextHref)} className="auth-link">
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
