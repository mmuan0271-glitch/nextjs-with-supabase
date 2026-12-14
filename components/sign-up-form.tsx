"use client";

import { cn } from "@/lib/utils";
import { PasswordField } from "@/components/connect/password-field";
import { useMainAppDemo } from "@/components/connect/main-app-demo";
import { IS_MAIN_APP_TERMS_DEMO, SAMPLE_EMAIL, SAMPLE_PASSWORD } from "@/lib/main-app-demo";
import { SupabaseSignUpForm } from "./connect/supabase-sign-up-form";
import type { SensitiveAgreement } from "@/lib/profiles/repository";
import styles from "@/components/connect/signup-consent-demo.module.css";
import { DEMO_AGREEMENT_SECTIONS } from "@/lib/demo-agreement";
import { SignupAgreement } from "./connect/signup-agreement";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { accountHref } from "@/lib/auth/journey";
import { StudentRegistrationFields } from "./connect/student-registration-fields";
import { isEligibleStudent, STUDENT_ELIGIBILITY_MESSAGE } from "@/lib/auth/student-eligibility";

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
      setError("Please read and accept the agreement to create your sample account, or continue as a guest.");
      return;
    }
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
            value={SAMPLE_PASSWORD}
            readOnly
            descriptionId={errorId}
            onChange={() => {}}
          />
          <PasswordField
            id="signup-confirm-password"
            label="Confirm Password"
            name="confirm-password"
            autoComplete="off"
            value={SAMPLE_PASSWORD}
            readOnly
            descriptionId={errorId}
            onChange={() => {}}
          />
          <SignupAgreement accepted={demo.accepted} onChange={accepted => { demo.setAccepted(accepted); setError(null); }}
            hint="Sample agreement. Your choice stays in this preview session.">
            <p>Sample wording for this preview.</p>
            {DEMO_AGREEMENT_SECTIONS.map(section => <section key={section.title}><h3>{section.title}</h3><p>{section.body}</p></section>)}
          </SignupAgreement>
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
