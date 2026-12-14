import Link from "next/link";
import { Activity, ArrowLeft, BriefcaseBusiness, GraduationCap, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { AccountTypeChooser } from "./account-type-chooser";
import styles from "./sign-in-entry.module.css";

export function SignInEntry({
  backHref,
  children,
}: {
  backHref?: string;
  children: ReactNode;
}) {
  return (
    <main id="login-content" tabIndex={-1} className={`entry-shell ${styles.page}`}>
      <div className={styles.intro}>
        <Link href="/home" aria-label="ConnectPHL home" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          <span>Connect<span className={styles.brandAccent}>PHL</span></span>
        </Link>

        <div className={styles.story}>
          <p className={styles.eyebrow}>Made for Philadelphia students</p>
          <p className={styles.headline}>Find the people and programs that move you forward.</p>
          <p className={styles.description}>Explore tutoring, internships, scholarships, clubs, and activities across the city.</p>
        </div>

        <div className={styles.orbit} aria-hidden="true">
          <span className={styles.orbitLine} />
          <span className={`${styles.tile} ${styles.education}`}><GraduationCap /></span>
          <span className={`${styles.tile} ${styles.opportunity}`}><BriefcaseBusiness /></span>
          <span className={`${styles.tile} ${styles.activity}`}><Activity /></span>
          <span className={styles.student}><UserRound fill="currentColor" /></span>
        </div>
        <p className={styles.caption}>Your next opportunity is closer than you think.</p>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelInner}>
          {backHref && (
            <Link href={backHref} className={styles.back}>
              <ArrowLeft size={17} aria-hidden="true" /> Back to account options
            </Link>
          )}
          {children}
        </div>
      </div>
    </main>
  );
}

export function AccountChoices({ signInHref, signUpHref }: { signInHref: string; signUpHref: string }) {
  return (
    <>
      <p className={styles.eyebrow}>Welcome to ConnectPHL</p>
      <h1 className={styles.heading}>Ready to get connected?</h1>
      <p className={styles.help}>Sign in to discover opportunities selected for Philadelphia students like you.</p>
      <div className={styles.actions}>
        <Link href={signInHref} className={styles.primary}>Sign in</Link>
        <AccountTypeChooser studentHref={signUpHref} className={styles.secondary} />
      </div>
      <p className={styles.note}><Link href="/home">Continue as guest</Link> <Link href="/teacher">Teacher portal</Link></p>
    </>
  );
}
