"use client";

import Link from "next/link";
import { createContext, useContext, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, FileText, FlaskConical } from "lucide-react";
import { HomeScreen } from "./home-screen";
import { AvailabilityPlanner } from "./availability-planner";
import { SmartProfileDemo } from "./smart-profile-demo";
import { BrandLogo } from "./entry-layout";
import { DEMO_AGREEMENT_SECTIONS, DEMO_AGREEMENT_VERSION, type DemoProfileSnapshot, type DemoSignupConsent } from "@/lib/demo-agreement";
import { SignupConsentDemo } from "./signup-consent-demo";
import styles from "./combined-demo.module.css";

const root = "/preview/connectphl";
const profilePath = `${root}/profile`;
const plannerPath = `${root}/planner`;
const termsPath = `${root}/terms`;
const signupPath = `${root}/sign-up`;
const DemoContext = createContext<{
  profile: DemoProfileSnapshot | null;
  complete: (profile: DemoProfileSnapshot) => void;
  clear: () => void;
  forgetProfile: () => void;
  beginProfile: () => void;
  profileEpoch: number;
  calendarDraft: string[] | null;
  changeCalendarDraft: (slots: string[]) => void;
  signupConsent: DemoSignupConsent | null;
  completeSignup: () => void;
  signupEpoch: number;
} | null>(null);

function useDemo() {
  const demo = useContext(DemoContext);
  if (!demo) throw new Error("Combined demo must be inside its preview layout.");
  return demo;
}

export function CombinedDemoProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<DemoProfileSnapshot | null>(null);
  const [profileEpoch, setProfileEpoch] = useState(0);
  const [calendarDraft, setCalendarDraft] = useState<string[] | null>(null);
  const [signupConsent, setSignupConsent] = useState<DemoSignupConsent | null>(null);
  const [signupEpoch, setSignupEpoch] = useState(0);
  return (
    <DemoContext.Provider value={{
      profile, complete: setProfile, clear: () => { setProfile(null); setSignupConsent(null); setSignupEpoch(epoch => epoch + 1); },
      forgetProfile: () => { setProfile(null); setSignupConsent(null); setProfileEpoch(epoch => epoch + 1); setSignupEpoch(epoch => epoch + 1); },
      beginProfile: () => { if (!profile) setProfileEpoch(epoch => epoch + 1); },
      profileEpoch, calendarDraft, changeCalendarDraft: setCalendarDraft,
      signupConsent, signupEpoch, completeSignup: () => {
        setSignupConsent({ acceptedAt: new Date().toISOString(), agreementVersion: DEMO_AGREEMENT_VERSION });
        setProfile(null); setProfileEpoch(epoch => epoch + 1);
      },
    }}>
      <aside className={styles.banner} aria-label="Combined demo information">
        <FlaskConical size={17} aria-hidden="true" />
        <span><strong>ConnectPHL demo</strong> · Sample profiles only. Calendar saving is optional on this device.</span>
      </aside>
      {children}
    </DemoContext.Provider>
  );
}

export function CombinedDemoHome() {
  const { profile, forgetProfile, beginProfile } = useDemo();
  return <HomeScreen
    homeHref={root} entryHref={signupPath} plannerHref={plannerPath} termsHref={termsPath}
    accountControls={<nav className={styles.account} aria-label="Demo profile">
      <span role="status">{profile ? "Sample profile ready" : "Exploring as a guest"}</span>
      {!profile && <Link href={signupPath} className={styles.profileLink}>Create Account<ArrowRight size={16} aria-hidden="true" /></Link>}
      <Link href={profilePath} onClick={beginProfile} className={styles.profileLink}>{profile ? "Review sample profile" : "Set up Smart Profile"}<ArrowRight size={16} aria-hidden="true" /></Link>
      {profile && <button type="button" onClick={forgetProfile}>Clear sample profile</button>}
    </nav>}
  />;
}

export function CombinedDemoPlanner() {
  const { calendarDraft, changeCalendarDraft, beginProfile } = useDemo();
  return <AvailabilityPlanner homeHref={root} profileHref={profilePath} termsHref={termsPath}
    draftSlots={calendarDraft ?? undefined} onDraftChange={changeCalendarDraft} onProfileOpen={beginProfile} />;
}

export function CombinedDemoProfile() {
  const { profile, complete, clear, profileEpoch, signupConsent } = useDemo();
  return <SmartProfileDemo
    key={profileEpoch}
    homeHref={root} plannerHref={plannerPath} termsHref={termsPath} showBanner={false}
    initialProfile={profile} onPreviewComplete={complete} onClearProfile={clear}
    initialConsent={signupConsent}
  />;
}

export function CombinedDemoSignup() {
  const { completeSignup, forgetProfile, signupEpoch } = useDemo();
  return <SignupConsentDemo key={signupEpoch} homeHref={root} termsHref={termsPath} profileHref={profilePath}
    onComplete={completeSignup} onGuest={forgetProfile} />;
}

export function CombinedDemoTerms() {
  const { beginProfile } = useDemo();
  return (
    <div className={styles.termsPage}>
      <a href="#terms-content" className={styles.skip}>Skip to agreement</a>
      <div className={styles.termsFrame}>
        <header className={styles.header}>
          <Link href={root} className={styles.brand} aria-label="ConnectPHL demo home"><BrandLogo /></Link>
          <Link href={root} className={styles.back}><ArrowLeft size={16} aria-hidden="true" />Back to categories</Link>
        </header>
        <main id="terms-content" tabIndex={-1}>
          <p className={styles.eyebrow}>Draft for your team’s review · {DEMO_AGREEMENT_VERSION}</p>
          <h1>Terms &amp; privacy</h1>
          <p className={styles.intro}>Read the sample agreement at any time. Opening this page does not accept it or create a profile.</p>
          <div className={styles.draftNote}><FileText size={20} aria-hidden="true" /><p>This is demonstration wording. A real support contact, retention/deletion rules, and your team’s review are still needed before a live agreement can be published.</p></div>
          <article className={styles.document} aria-label="Sample sensitive-data agreement">
            <h2>Sensitive-data agreement</h2>
            {DEMO_AGREEMENT_SECTIONS.map(section => <section key={section.title} id={section.title === "Your free-time calendar" ? "calendar-privacy" : undefined}><h3>{section.title}</h3><p>{section.body}</p></section>)}
          </article>
          <div className={styles.termsActions}><Link href={signupPath} className={styles.primary}>Back to Create Account <ArrowRight size={17} aria-hidden="true" /></Link><Link href={profilePath} onClick={beginProfile} className={styles.back}>Set up a sample profile</Link><Link href={plannerPath} className={styles.back}>Use the calendar as a guest</Link></div>
        </main>
        <footer className={styles.footer}><Link href={root}>Back to categories</Link><Link href={plannerPath}>Plan your free time</Link><span>Tech Nova · ConnectPHL</span></footer>
      </div>
    </div>
  );
}
