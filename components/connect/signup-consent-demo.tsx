"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, FileText } from "lucide-react";
import { AuthFrame, EntryScreen } from "./entry-layout";
import { PasswordField } from "./password-field";
import { DEMO_AGREEMENT_VERSION } from "@/lib/demo-agreement";
import styles from "./signup-consent-demo.module.css";

export function SignupConsentDemo({ homeHref, termsHref, profileHref, onComplete, onGuest }: {
  homeHref: string; termsHref: string; profileHref: string;
  onComplete: () => void; onGuest: () => void;
}) {
  const [accepted, setAccepted] = useState(false);
  const [complete, setComplete] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { setReady(true); }, []);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  useEffect(() => { if (complete) headingRef.current?.focus(); }, [complete]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accepted) {
      setError("Read the sample Terms & Privacy Agreement and check the acceptance box before continuing. Guest access is also available.");
      return;
    }
    onComplete(); setError(null); setComplete(true);
  }

  return <EntryScreen contentId="signup-demo-content">
    <AuthFrame welcomeHref={homeHref} backHref={homeHref} backLabel="Back to categories">
      {complete ? <div className="auth-form">
        <CircleCheck size={36} className={styles.success} aria-hidden="true" />
        <h1 ref={headingRef} tabIndex={-1} className="auth-heading">Signup preview complete</h1>
        <p className="auth-intro">You accepted sample agreement {DEMO_AGREEMENT_VERSION}. No real account was created and no email was sent.</p>
        <p className={styles.note}>Next, try the Smart Profile form. You won’t need to accept the same sample agreement again.</p>
        <Link href={profileHref} className={`auth-primary ${styles.primary}`}>Continue to Smart Profile <ArrowRight size={18} aria-hidden="true" /></Link>
        <p className="auth-guest"><Link href={homeHref} onClick={onGuest} className="auth-guest-link">Continue as guest</Link></p>
      </div> : <div className="auth-form">
        <h1 className="auth-heading">Create Account</h1>
        <p className="auth-intro">Join ConnectPHL and discover what’s possible.</p>
        <p className={styles.note}>Account-creation demo · Sample credentials are provided. Please don’t enter real passwords.</p>
        <form method="post" noValidate onSubmit={submit}>
          <fieldset disabled={!ready} className={styles.fields}>
            <legend className="sr-only">Sample account details and agreement</legend>
            <div className="auth-field"><label htmlFor="signup-demo-email" className="auth-label">Email</label><input id="signup-demo-email" type="email" className="auth-input" value="student@example.com" readOnly autoComplete="off" /></div>
            <PasswordField id="signup-demo-password" name="sample-password" label="Password" value="sample-password" readOnly autoComplete="off" onChange={() => {}} />
            <PasswordField id="signup-demo-confirm" name="sample-confirm-password" label="Confirm Password" value="sample-password" readOnly autoComplete="off" onChange={() => {}} />
            <section className={styles.agreement} aria-labelledby="signup-agreement-heading">
              <h2 id="signup-agreement-heading"><FileText size={18} aria-hidden="true" />Terms &amp; Privacy Agreement</h2>
              <p>Read how your age, grade, ZIP code, and optional calendar schedule would be used and protected.</p>
              <Link href={termsHref} className={styles.readLink}>Read Terms &amp; Privacy</Link>
              <label className={styles.acceptance}>
                <input type="checkbox" required checked={accepted} aria-describedby={`signup-agreement-note${error ? " signup-demo-error" : ""}`}
                  onChange={event => { setAccepted(event.target.checked); setError(null); }} />
                <span>I have read and accept the sample Terms &amp; Privacy Agreement <strong>for this demo</strong>.</span>
              </label>
              <p id="signup-agreement-note" className={styles.hint}>Draft version {DEMO_AGREEMENT_VERSION}. This does not record legal consent or create a real account.</p>
            </section>
            {error && <p ref={errorRef} id="signup-demo-error" role="alert" tabIndex={-1} className="auth-error">{error}</p>}
            <button type="submit" className={`auth-primary ${styles.primary}`}>Create demo account <ArrowRight size={18} aria-hidden="true" /></button>
          </fieldset>
        </form>
        <p className="auth-guest"><Link href={homeHref} onClick={onGuest} className="auth-guest-link">Continue as guest</Link></p>
      </div>}
    </AuthFrame>
  </EntryScreen>;
}
