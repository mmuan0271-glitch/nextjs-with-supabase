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
  signOut: () => void;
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
  useEffect(() => { setReady(true); }, []);
  const signOut = () => { setSignedIn(false); setAccepted(false); };
  return (
    <MainAppDemoContext.Provider value={{
      ready, signedIn, accepted, setAccepted,
      createAccount: () => { setSignedIn(true); },
      signIn: () => { setSignedIn(true); }, signOut,
      calendarDraft, changeCalendarDraft,
    }}>
      <aside className={styles.banner} aria-label="Preview information">
        <FlaskConical size={18} aria-hidden="true" />
        <span><strong>Preview copy of ConnectPHL</strong> · Sample accounts only. No real accounts or emails.</span>
        <button type="button" disabled={!ready} onClick={() => {
          signOut(); changeCalendarDraft(null); router.push("/auth/sign-up");
        }}>Restart signup demo</button>
      </aside>
      {children}
    </MainAppDemoContext.Provider>
  );
}

export function MainAppDemoAccountControls() {
  const { ready, signedIn, signOut } = useMainAppDemo();
  const router = useRouter();
  return (
    <nav className={accountStyles.accountControls} aria-label="Account">
      <span className={accountStyles.accountStatus} role="status">{signedIn ? "Signed in · sample account" : "Exploring as a guest"}</span>
      {signedIn ? <button type="button" className={accountStyles.accountButton} disabled={!ready}
        onClick={() => { signOut(); router.push("/auth/login"); }}>Sign out</button> : <>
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
  return (
    <EntryScreen contentId="signup-complete">
      <AuthFrame>
        <h1 className="auth-heading">{signedIn && accepted ? "You’re ready to explore." : "Try creating an account."}</h1>
        <p className="auth-intro">{signedIn && accepted
          ? "Your sample account is ready and your agreement choice is recorded for this preview session."
          : "Return to Create Account to preview the agreement and checkbox."}</p>
        <p className={styles.note}>No real account was created and no email was sent. Reloading clears the sample sign-in and agreement choice.</p>
        <div className={styles.actions}>
          <Link href={signedIn && accepted ? "/home" : "/auth/sign-up"} className="auth-primary">{signedIn && accepted ? "Choose a category" : "Back to Create Account"}</Link>
          <Link href="/home" className="auth-guest-link" onClick={signOut}>Continue as guest</Link>
        </div>
      </AuthFrame>
    </EntryScreen>
  );
}
