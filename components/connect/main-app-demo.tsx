"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AvailabilityPlanner } from "./availability-planner";
import { AuthFrame, EntryScreen } from "./entry-layout";
import styles from "./main-app-demo.module.css";
import accountStyles from "./home-screen.module.css";

type DemoState = {
  ready: boolean;
  signedIn: boolean;
  accepted: boolean;
  setAccepted: (accepted: boolean) => void;
  createAccount: () => void;
  signIn: () => void;
  signOut: () => Promise<boolean>;
  calendarDraft: string[] | null;
  changeCalendarDraft: (slots: string[]) => void;
};
const MainAppDemoContext = createContext<DemoState | null>(null);

export function useMainAppDemo() {
  const demo = useContext(MainAppDemoContext);
  if (!demo) throw new Error("This preview needs MainAppDemoProvider.");
  return demo;
}

export function MainAppDemoProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [calendarDraft, changeCalendarDraft] = useState<string[] | null>(null);
  const [sessionError, setSessionError] = useState("");
  useEffect(() => { setReady(true); }, []);
  const signOut = async () => {
    try {
      const response = await fetch("/api/demo/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "clear" }) });
      if (!response.ok) throw new Error("Your sample profile could not be cleared. Please try again.");
      setSignedIn(false); setAccepted(false); setSessionError(""); router.refresh(); return true;
    } catch (error) { setSessionError(error instanceof Error ? error.message : "Please try again."); return false; }
  };
  return (
    <MainAppDemoContext.Provider value={{
      ready, signedIn, accepted, setAccepted,
      createAccount: () => { setSignedIn(true); },
      signIn: () => { setSignedIn(true); }, signOut,
      calendarDraft, changeCalendarDraft,
    }}>
      <aside className={styles.banner} aria-label="Preview information">
        <FlaskConical size={18} aria-hidden="true" />
        <span><strong>ConnectPHL MVP preview</strong> · Fictional profiles, programs, and groups. No real accounts, emails, or applications.</span>
        <button type="button" disabled={!ready} onClick={async () => {
          if (await signOut()) { changeCalendarDraft(null); router.push("/auth/sign-up"); }
        }}>Restart signup demo</button>
      </aside>
      {sessionError && <p className="auth-error" role="alert">{sessionError}</p>}
      {children}
    </MainAppDemoContext.Provider>
  );
}

export function MainAppDemoAccountControls({ profileActive = false }: { profileActive?: boolean } = {}) {
  const { ready, signedIn, signOut } = useMainAppDemo();
  const router = useRouter();
  return (
    <nav className={accountStyles.accountControls} aria-label="Account">
      <Link href="/profile" className={accountStyles.accountLink}>Smart Profile</Link>
      <span className={accountStyles.accountStatus} role="status">{profileActive ? "Sample profile active" : signedIn ? "Signed in · sample account" : "Exploring as a guest"}</span>
      {signedIn || profileActive ? <button type="button" className={accountStyles.accountButton} disabled={!ready}
        onClick={async () => { if (await signOut()) router.push("/auth/login"); }}>Sign out</button> : <>
        <Link href="/auth/login" className={accountStyles.accountLink}>Sign in</Link>
        <Link href="/auth/sign-up" className={accountStyles.accountButton}>Create account</Link>
      </>}
    </nav>
  );
}

export function MainAppDemoPlanner() {
  const { calendarDraft, changeCalendarDraft } = useMainAppDemo();
  return <AvailabilityPlanner termsHref="/terms" draftSlots={calendarDraft ?? undefined}
    onDraftChange={changeCalendarDraft} />;
}

export function MainAppDemoSignupSuccess() {
  const { signedIn, accepted, signOut } = useMainAppDemo();
  const router = useRouter();
  return (
    <EntryScreen contentId="signup-complete">
      <AuthFrame>
        <h1 className="auth-heading">{signedIn && accepted ? "You’re ready to explore." : "Try creating an account."}</h1>
        <p className="auth-intro">{signedIn && accepted
          ? "Your sample account is ready and your agreement choice is recorded for this preview session."
          : "Return to Create Account to preview the agreement and checkbox."}</p>
        <p className={styles.note}>No real account was created and no email was sent. Reloading clears the sample sign-in and agreement choice.</p>
        <div className={styles.actions}>
          {signedIn && accepted && <Link href="/profile" className="auth-primary">Set up Smart Profile</Link>}
          <Link href={signedIn && accepted ? "/home" : "/auth/sign-up"} className="auth-guest-link">{signedIn && accepted ? "Choose a category" : "Back to Create Account"}</Link>
          <Link href="/home" className="auth-guest-link" onClick={async event => { event.preventDefault(); if (await signOut()) router.push("/home"); }}>Continue as guest</Link>
        </div>
      </AuthFrame>
    </EntryScreen>
  );
}
