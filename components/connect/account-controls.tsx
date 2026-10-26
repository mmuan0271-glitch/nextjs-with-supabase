"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { LogoutButton } from "@/components/logout-button";
import styles from "./home-screen.module.css";

type AccountStatus = "checking" | "signed-in" | "guest" | "unavailable";

export function AccountControls() {
  const [accountError, setAccountError] = useState<string | null>(null);
  const [status, setStatus] = useState<AccountStatus>(
    hasSupabaseConfig() ? "checking" : "guest",
  );

  useEffect(() => {
    if (!hasSupabaseConfig()) return;

    let active = true;
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // This only controls the account label. Server authorization still
        // verifies the user and database access remains subject to RLS.
        if (active) {
          setStatus(session ? "signed-in" : "guest");
          if (session) setAccountError(null);
        }
      },
    );

    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (data.user) setStatus("signed-in");
      else if (error && error.name !== "AuthSessionMissingError") {
        setStatus("unavailable");
      } else setStatus("guest");
    }).catch(() => {
      if (active) setStatus("unavailable");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <nav className={styles.accountControls} aria-label="Account">
      <span className={styles.accountStatus} role="status" aria-live="polite">
        {status === "checking" && "Checking sign-in…"}
        {status === "signed-in" && "Signed in"}
        {status === "unavailable" && "Sign-in status unavailable"}
      </span>
      {status === "signed-in" ? (
        <>
          <Link href="/auth/onboarding" className={styles.accountLink}>
            My profile
          </Link>
          <LogoutButton
            className={styles.accountButton}
            onError={setAccountError}
          />
        </>
      ) : (
        <>
          <Link href="/auth/login" className={styles.accountLink}>Sign in</Link>
          <Link href="/auth/sign-up" className={styles.accountButton}>
            Create account
          </Link>
        </>
      )}
      {accountError && (
        <p className={styles.accountError} role="alert">
          {accountError}
        </p>
      )}
    </nav>
  );
}
