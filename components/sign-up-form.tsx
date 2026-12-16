"use client";

import { cn } from "@/lib/utils";
import {
  meetsSignupPasswordRequirements,
  PasswordField,
  SIGNUP_PASSWORD_PLACEHOLDER,
  SIGNUP_PASSWORD_REQUIREMENTS_ERROR,
} from "@/components/connect/password-field";
import { useMainAppDemo } from "@/components/connect/main-app-demo";
import { IS_MAIN_APP_TERMS_DEMO, SAMPLE_EMAIL } from "@/lib/main-app-demo";
import { SupabaseSignUpForm } from "./connect/supabase-sign-up-form";
import type { SensitiveAgreement } from "@/lib/profiles/repository";
import { ShieldCheck } from "lucide-react";
import styles from "@/components/connect/signup-consent-demo.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { accountHref, SIGNUP_TERMS_URL } from "@/lib/auth/journey";
import { StudentRegistrationFields } from "./connect/student-registration-fields";
import { isEligibleStudent, STUDENT_ELIGIBILITY_MESSAGE } from "@/lib/auth/student-eligibility";

const AGREEMENT_ERROR = "Please read and accept the agreement to create your sample account, or continue as a guest.";

export function SignUpForm({ agreement, nextHref = "/profile", ...props }: React.ComponentPropsWithoutRef<"div"> & { agreement?: SensitiveAgreement | null; nextHref?: string }) {
  return IS_MAIN_APP_TERMS_DEMO ? <DemoSignUpForm nextHref={nextHref} {...props} /> : <SupabaseSignUpForm agreement={agreement ?? null} nextHref={nextHref} {...props} />;
}

function DemoSignUpForm({
  nextHref,
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & { nextHref: string }) {
  const demo = useMainAppDemo();
  const [error, setError] = useState<string | null>(null);
  const [age, setAge] = useState("15");
  const [grade, setGrade] = useState("10");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const router = useRouter();
  const errorId = error ? "signup-error" : undefined;

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demo.ready) return;
    setError(null);
    if (!isEligibleStudent(Number(age), Number(grade))) {
      setError(STUDENT_ELIGIBILITY_MESSAGE);
      return;
    }
    if (!demo.accepted) {
      setError(AGREEMENT_ERROR);
      return;
    }
    if (!meetsSignupPasswordRequirements(password)) {
      setError(SIGNUP_PASSWORD_REQUIREMENTS_ERROR);
      return;
    }
    demo.createAccount();
    router.replace(`/auth/sign-up-success?${new URLSearchParams({ next: nextHref })}`);
  };

  return (
    <div className={cn("auth-form", className)} {...props}>
      <h1 className="auth-heading">Create Account</h1>
      <p className="auth-intro">
        Join ConnectPHL and discover what’s possible.
      </p>
      <p className={styles.note}>Try this form with the sample details below. Signup is simulated in this preview.</p>
      <p className={styles.note}><Link href="/preview/auth-emails" className="auth-link">Preview the ConnectPHL emails</Link></p>
      <form onSubmit={handleSignUp} method="post">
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
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              required
              value={SAMPLE_EMAIL}
              readOnly
              aria-describedby={errorId}
            />
          </div>
          <PasswordField
            id="signup-password"
            label="Password"
            name="password"
            autoComplete="off"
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
            autoComplete="off"
            placeholder="Re-enter your password"
            value={repeatPassword}
            required={false}
            descriptionId={errorId}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
          <section className={styles.agreement} aria-labelledby="signup-agreement-title">
            <h2 id="signup-agreement-title">
              <ShieldCheck size={19} aria-hidden="true" />
              <a href={SIGNUP_TERMS_URL} target="_blank" rel="noreferrer" className="auth-link underline underline-offset-4"
                aria-label="Terms & Privacy Agreement, opens in a new tab">
                Terms &amp; Privacy Agreement
              </a>
            </h2>
            <p>Your age, grade, and ZIP code would help us find programs that fit you. Learn how your information would be used and protected.</p>
            <Link href={`/terms?${new URLSearchParams({ from: "signup", next: nextHref })}`} className={styles.readLink}>Read Terms &amp; Privacy</Link>
            <label className={styles.acceptance} htmlFor="signup-accept-terms">
              <input id="signup-accept-terms" type="checkbox" disabled={!demo.ready}
                checked={demo.accepted} aria-required="true" aria-invalid={error === AGREEMENT_ERROR}
                aria-describedby={error === AGREEMENT_ERROR ? errorId : "signup-agreement-hint"}
                onChange={e => { demo.setAccepted(e.target.checked); setError(null); }} />
              <span>I have read and agree to the Terms &amp; Privacy and sensitive-data agreement.</span>
            </label>
            <p id="signup-agreement-hint" className={styles.hint}>Draft agreement for this preview. Acceptance stays in this session only. You can browse as a guest without accepting.</p>
          </section>
          {error && (
            <p id="signup-error" className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="auth-primary" disabled={!demo.ready}>
            Create Account
          </button>
        </div>
        <p className="auth-switch">
          Already have an account?{" "}
          <Link href={accountHref("login", nextHref)} className="auth-link">
            Sign In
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
