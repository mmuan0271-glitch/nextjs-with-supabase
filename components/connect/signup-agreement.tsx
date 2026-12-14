"use client";

import { useId, useState, type ReactNode } from "react";
import { AuthDialog } from "./auth-dialog";
import dialogStyles from "./auth-dialog.module.css";
import styles from "./signup-consent-demo.module.css";

export function SignupAgreement({ accepted, onChange, hint, children }: {
  accepted: boolean;
  onChange: (accepted: boolean) => void;
  hint: string;
  children: ReactNode;
}) {
  const [reviewed, setReviewed] = useState(false);
  const hintId = useId();

  return <section className={styles.agreement} aria-label="Terms and privacy agreement">
    <h2>Terms &amp; Privacy</h2>
    <AuthDialog title="Terms & Privacy" trigger="Read Terms & Privacy" triggerClassName={styles.readLink}
      onClose={() => setReviewed(true)}>
      <div className={dialogStyles.document}>{children}</div>
    </AuthDialog>
    <label className={styles.acceptance}>
      <input type="checkbox" name="acceptSensitiveTerms" required checked={accepted}
        disabled={!reviewed && !accepted} aria-describedby={hintId}
        onChange={event => onChange(event.target.checked)} />
      <span>I agree to the sensitive-data agreement.</span>
    </label>
    <p id={hintId} className={styles.hint}>{reviewed || accepted ? hint : "Open the agreement to review it before accepting."}</p>
  </section>;
}
