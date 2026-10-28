"use client";

import { MailCheck, RefreshCw } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { AccountAudience } from "./account-audience-picker";
import styles from "./demo-access-code.module.css";

type DemoAttempt = {
  code: string;
  expiresAt: number;
};

function createDemoAttempt(previousCode?: string): DemoAttempt {
  const random = new Uint32Array(1);
  window.crypto.getRandomValues(random);
  let code = String(100000 + (random[0] % 900000));
  // A replacement must visibly invalidate the previous sample code, even if
  // the random draw happens to repeat it. This is a local UI demonstration.
  if (code === previousCode) {
    code = String(100000 + ((Number(code) - 100000 + 1) % 900000));
  }
  return { code, expiresAt: Date.now() + 10 * 60 * 1000 };
}

export function DemoAccessCode({
  audience,
  email,
  purpose,
  onVerified,
  onBack,
}: {
  audience: AccountAudience;
  email: string;
  purpose: "sign-in" | "sign-up";
  onVerified: () => void;
  onBack: () => void;
}) {
  const id = useId();
  const [demoAttempt, setDemoAttempt] = useState<DemoAttempt | null>(null);
  const [demoCodeInput, setDemoCodeInput] = useState("");
  const [demoFailures, setDemoFailures] = useState(0);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [demoVerified, setDemoVerified] = useState(false);
  const demoConsumed = useRef(false);
  const demoInput = useRef<HTMLInputElement>(null);
  const audienceLabel = audience === "student" ? "Student" : "Teacher";
  const demoLocked = demoFailures >= 5;

  useEffect(() => {
    // Generate only in the browser; the code and attempt never leave this
    // component. The parent also keys each new flow so old attempts unmount.
    setDemoAttempt(createDemoAttempt());
    setDemoCodeInput("");
    setDemoFailures(0);
    setDemoError(null);
    setDemoNotice(null);
    setDemoVerified(false);
    demoConsumed.current = false;
  }, [audience, email, purpose]);

  function verifyDemoCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!demoAttempt || demoConsumed.current || demoLocked) return;
    setDemoNotice(null);

    if (Date.now() >= demoAttempt.expiresAt) {
      setDemoError("This demo code has expired. Resend a code to try again.");
      return;
    }

    if (demoCodeInput.trim() !== demoAttempt.code) {
      const failedAttempts = demoFailures + 1;
      setDemoFailures(failedAttempts);
      setDemoError(
        failedAttempts >= 5
          ? "Too many incorrect attempts. Resend a new demo code to try again."
          : "That code doesn’t match. Use the 6-digit code in the demo inbox below.",
      );
      return;
    }

    // Consume first so repeated submits cannot fire the continuation twice.
    demoConsumed.current = true;
    setDemoVerified(true);
    setDemoError(null);
    onVerified();
  }

  function resendDemoCode() {
    if (demoConsumed.current) return;
    setDemoAttempt(createDemoAttempt(demoAttempt?.code));
    setDemoCodeInput("");
    setDemoFailures(0);
    setDemoError(null);
    setDemoNotice("A new sample code is ready in the demo inbox. The previous code no longer works.");
    demoInput.current?.focus();
  }

  return (
    <div className={styles.content}>
      <div className={styles.icon}>
        <MailCheck size={28} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <p className={styles.eyebrow}>
        {purpose === "sign-up" ? "Account creation preview" : "Sign-in preview"}
      </p>
      <h1 className="auth-heading" tabIndex={-1}>Check your email</h1>
      <p className={styles.introduction}>
        Enter the 6-digit {audience} access code for <strong>{email}</strong>.
      </p>
      <p className={styles.previewNote}>No real email was sent. Use the sample inbox below to try this step.</p>

      <form onSubmit={verifyDemoCode} method="post" noValidate>
        <label className={styles.inputLabel} htmlFor={`${id}-code`}>Access code</label>
        <input
          ref={demoInput}
          className={styles.input}
          id={`${id}-code`}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          pattern="[0-9]{6}"
          placeholder="000000"
          value={demoCodeInput}
          disabled={!demoAttempt || demoLocked || demoVerified}
          aria-invalid={!!demoError}
          aria-describedby={`${id}-hint${demoError ? ` ${id}-error` : ""}`}
          onChange={(event) => {
            setDemoCodeInput(event.target.value);
            setDemoError(null);
          }}
        />
        <p className={styles.hint} id={`${id}-hint`}>
          Each demo code lasts 10 minutes. A new code replaces the previous one.
        </p>
        {demoError && <p className={styles.error} id={`${id}-error`} role="alert">{demoError}</p>}
        <button className={styles.verify} type="submit" disabled={!demoAttempt || demoLocked || demoVerified}>
          {demoVerified ? "Code verified" : `Verify ${audience} code`}
        </button>
      </form>

      <section className={styles.inbox} aria-labelledby={`${id}-inbox`}>
        <h2 id={`${id}-inbox`}>Demo inbox · {audienceLabel}</h2>
        <p className={styles.recipient}>{email}</p>
        <p className={styles.code} aria-label="Sample access code">{demoAttempt?.code ?? "······"}</p>
        <button
          className={styles.useCode}
          type="button"
          disabled={!demoAttempt || demoLocked || demoVerified}
          onClick={() => {
            if (!demoAttempt) return;
            setDemoCodeInput(demoAttempt.code);
            setDemoError(null);
            demoInput.current?.focus();
          }}
        >
          Use demo code
        </button>
        <p className={styles.inboxNote}>Sample message for this {audience} {purpose === "sign-up" ? "account creation" : "sign-in"} attempt.</p>
      </section>

      <div className={styles.actions}>
        <button type="button" onClick={resendDemoCode} disabled={!demoAttempt || demoVerified}>
          <RefreshCw size={16} aria-hidden="true" /> Resend demo code
        </button>
        <button type="button" onClick={onBack}>Back to sign in</button>
      </div>
      {demoNotice && <p className={styles.notice} role="status">{demoNotice}</p>}
    </div>
  );
}
