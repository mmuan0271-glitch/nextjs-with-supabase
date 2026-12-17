"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { PasswordField } from "./password-field";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import type { TeacherChallenge } from "@/lib/auth/teacher-access-types";
import { readTeacherPreviewDecision } from "@/lib/auth/teacher-preview";
import styles from "./teacher-portal.module.css";

const sampleEmail = "teacher@example.test";
const samplePassword = "sample-password";
const sampleCode = "482913";
const previewChallenge = (): TeacherChallenge => ({
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  resendAfter: new Date().toISOString(),
});

async function teacherRequest<T>(step: "start" | "verify" | "resend" | "cancel", body = {}): Promise<T> {
  const response = await fetch(`/api/teacher-access/${step}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Teacher sign-in is temporarily unavailable.");
  return data;
}

export function TeacherPortalSignIn({ onPreviewSuccess, accessRejected = false }: {
  onPreviewSuccess?: () => void;
  accessRejected?: boolean;
}) {
  const demo = IS_MAIN_APP_TERMS_DEMO;
  const title = useRef<HTMLHeadingElement>(null);
  const [email, setEmail] = useState(demo ? sampleEmail : "");
  const [password, setPassword] = useState(demo ? samplePassword : "");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<TeacherChallenge | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const [sampleAttempts, setSampleAttempts] = useState(0);

  async function run(action: () => Promise<void>) {
    if (working) return;
    setWorking(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error && error.name === "Error" ? error.message : "The request did not finish. Try again.");
    } finally {
      setWorking(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      if (demo && readTeacherPreviewDecision() !== "approved") {
        throw new Error("This sample teacher needs administrator approval before signing in.");
      }
      if (!challenge) {
        const next = demo ? previewChallenge() : await teacherRequest<TeacherChallenge>("start", { email, password });
        if (!demo) setPassword("");
        setChallenge(next);
        requestAnimationFrame(() => title.current?.focus());
        return;
      }

      if (demo) {
        if (Date.now() >= Date.parse(challenge.expiresAt) || sampleAttempts >= 5) {
          throw new Error("Start again for a new sample code.");
        }
        if (code.trim() !== sampleCode) {
          setSampleAttempts(current => current + 1);
          throw new Error("That email code did not match. Check the code and try again.");
        }
        onPreviewSuccess?.();
        return;
      }

      await teacherRequest("verify", { code });
      window.location.assign("/teacher");
    });
  }

  function restart() {
    void run(async () => {
      if (!demo) await teacherRequest("cancel");
      setChallenge(null);
      setCode("");
      setSampleAttempts(0);
      requestAnimationFrame(() => title.current?.focus());
    });
  }

  function resend() {
    void run(async () => {
      setChallenge(demo ? previewChallenge() : await teacherRequest<TeacherChallenge>("resend"));
      setCode("");
      setNotice(demo ? "A fresh sample code is ready." : "A new code was sent to your school email.");
    });
  }

  return <div className={styles.columns}>
    <section className={styles.card} aria-labelledby="teacher-sign-in-title">
      <h1 ref={title} tabIndex={-1} id="teacher-sign-in-title" className={styles.heading}>{challenge ? "Check your school email" : "Teacher sign in"}</h1>
      <p className={styles.intro}>{challenge ? "Enter the six-digit code to open the teacher portal." : "Sign in with the school email your administrator approved."}</p>
      {demo && <p className={styles.status}>{challenge ? <>Sample email code <strong>{sampleCode}</strong></> : "Preview with an approved sample account."}</p>}
      {accessRejected && !challenge && <p className={styles.status}>Use your approved school account to open the portal.</p>}
      <form className={styles.form} aria-busy={working} onSubmit={submit}>
        {challenge ? <div className="auth-field">
          <label className="auth-label" htmlFor="teacher-code">Email code</label>
          <input className="auth-input" id="teacher-code" value={code} onChange={event => setCode(event.target.value)}
            inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
        </div> : <>
          <div className="auth-field">
            <label className="auth-label" htmlFor="teacher-email">School email</label>
            <input className="auth-input" id="teacher-email" type="email" autoComplete={demo ? "off" : "username"}
              required maxLength={254} value={email} readOnly={demo} onChange={event => setEmail(event.target.value)} />
          </div>
          <PasswordField id="teacher-password" name="password" label="Password" autoComplete={demo ? "off" : "current-password"}
            value={password} onChange={event => setPassword(event.target.value)} readOnly={demo} />
          <Link className={styles.link} href="/auth/forgot-password">Forgot password?</Link>
        </>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p role="status" className={styles.status}>{notice}</p>}
        <button className={styles.button} type="submit" disabled={working}>{working ? "Please wait…" : challenge ? "Verify and sign in" : "Send email code"}</button>
        {challenge && <div className={styles.controls}>
          <button className={styles.link} type="button" disabled={working} onClick={resend}>Send a new code</button>
          <button className={styles.link} type="button" disabled={working} onClick={restart}>Start over</button>
        </div>}
      </form>
    </section>
    <aside className={styles.support}>
      <h2>Need teacher access?</h2>
      <p>Ask your school or ConnectPHL administrator to verify and approve your school account. After approval, you’ll use your password and a fresh email code to sign in.</p>
      <Link className={styles.link} href="/admin/teachers" prefetch={false}>Administrator sign in</Link>
      <Link className={styles.link} href="/home">Browse public programs</Link>
    </aside>
  </div>;
}
