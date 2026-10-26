"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { LoginForm } from "@/components/login-form";
import { SignUpForm } from "@/components/sign-up-form";
import styles from "./account-entry-form.module.css";

type AccountMode = "sign-in" | "create-account";

export function AccountEntryForm() {
  const [mode, setMode] = useState<AccountMode>("sign-in");
  const formPanel = useRef<HTMLDivElement>(null);
  const focusAfterSwitch = useRef(false);

  function focusHeading() {
    formPanel.current?.querySelector<HTMLHeadingElement>("h1")?.focus();
  }

  useEffect(() => {
    if (focusAfterSwitch.current) {
      focusHeading();
      focusAfterSwitch.current = false;
    }
  }, [mode]);

  function chooseMode(nextMode: AccountMode) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      // Keep native open-in-new-tab behavior and useful links without JavaScript.
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      if (nextMode === mode) {
        focusHeading();
      } else {
        focusAfterSwitch.current = true;
        setMode(nextMode);
      }
    };
  }

  const chooseSignIn = chooseMode("sign-in");
  const chooseCreateAccount = chooseMode("create-account");

  return (
    <div className={styles.entry}>
      <nav className={styles.switcher} aria-label="Account options">
        <Link
          href="/auth/login"
          aria-current={mode === "sign-in" ? "true" : undefined}
          aria-controls="account-form-panel"
          onClick={chooseSignIn}
        >
          Sign in
        </Link>
        <Link
          href="/auth/sign-up"
          aria-current={mode === "create-account" ? "true" : undefined}
          aria-controls="account-form-panel"
          onClick={chooseCreateAccount}
        >
          Create account
        </Link>
      </nav>

      <div
        id="account-form-panel"
        ref={formPanel}
        role="region"
        aria-labelledby={mode === "sign-in" ? "login-heading" : "signup-heading"}
      >
        {mode === "sign-in" ? (
          <LoginForm onCreateAccount={chooseCreateAccount} />
        ) : (
          <SignUpForm onSignIn={chooseSignIn} />
        )}
      </div>
    </div>
  );
}
