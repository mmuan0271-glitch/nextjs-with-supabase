import type { Metadata } from "next";
import { ArrowRight, MailCheck } from "lucide-react";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Check your email · ConnectPHL",
};

export default function Page() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <main className={styles.card} aria-labelledby="confirmation-heading">
          <Link
            href="/auth/login"
            className={styles.brand}
            aria-label="ConnectPHL sign in"
          >
            Connect<span>PHL</span>
          </Link>

          <div className={styles.content}>
            <div className={styles.intro}>
              <div className={styles.mailIcon}>
                <MailCheck size={32} strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h1 id="confirmation-heading">Check your email</h1>
              <p>You’re one step closer to your next opportunity.</p>
            </div>

            <div className={styles.instructions}>
              <h2>Confirm your ConnectPHL account</h2>
              <p>
                If your email is eligible for a new account, you’ll receive a
                confirmation link.
              </p>
              <p>
                Open the link in the <strong>same browser</strong> you used to
                sign up. After confirming your email, you can set up your
                student profile.
              </p>

              <aside className={styles.help} aria-labelledby="email-help-heading">
                <h3 id="email-help-heading">Can’t find the email?</h3>
                <p>Check your spam or junk folder.</p>
                <p>
                  Already have an account? Sign in below or{" "}
                  <Link href="/auth/forgot-password">reset your password</Link>.
                </p>
              </aside>
            </div>
          </div>

          <nav className={styles.actions} aria-label="Next steps">
            <Link href="/auth/login" className={styles.primaryAction}>
              Back to sign in
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/home" className={styles.guestAction}>
              Continue as guest
            </Link>
          </nav>
        </main>

        <footer className={styles.footer}>
          <span>Tech Nova · ConnectPHL</span>
          <span>Your city. Your possibilities.</span>
        </footer>
      </div>
    </div>
  );
}
