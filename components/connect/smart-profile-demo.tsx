"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, FileText, FlaskConical, LockKeyhole, MapPin, Palette, ShieldCheck, BriefcaseBusiness } from "lucide-react";
import { BrandLogo, LearningIllustration } from "./entry-layout";
import styles from "./smart-profile-demo.module.css";
import { DEMO_AGREEMENT_SECTIONS as sections, DEMO_AGREEMENT_VERSION as agreementVersion, type DemoProfileSnapshot, type DemoSignupConsent } from "@/lib/demo-agreement";

type Step = "agreement" | "profile" | "review" | "guardian" | "guest";
type Details = { age: string; grade: string; zip: string };
const emptyDetails: Details = { age: "", grade: "", zip: "" };

// Review-only interaction. No Auth client, network writes, browser persistence,
// real consent receipt, or claim of an approved legal agreement is involved.
export function SmartProfileDemo({
  homeHref, plannerHref, termsHref, showBanner = true,
  initialProfile, initialConsent, onPreviewComplete, onClearProfile,
}: {
  homeHref?: string; plannerHref?: string; termsHref?: string; showBanner?: boolean;
  initialProfile?: DemoProfileSnapshot | null;
  initialConsent?: DemoSignupConsent | null;
  onPreviewComplete?: (profile: DemoProfileSnapshot) => void;
  onClearProfile?: () => void;
} = {}) {
  const initial = initialProfile?.agreementVersion === agreementVersion ? initialProfile : null;
  const consent = initialConsent?.agreementVersion === agreementVersion ? initialConsent : null;
  const [step, setStep] = useState<Step>(initial ? "review" : consent ? "profile" : "agreement");
  const [accepted, setAccepted] = useState(!!initial || !!consent);
  const [acceptedAt, setAcceptedAt] = useState<string | null>(initial?.acceptedAt ?? consent?.acceptedAt ?? null);
  const [details, setDetails] = useState<Details>(initial?.details ?? emptyDetails);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const focusAfterStep = useRef(false);
  const errorPanel = useRef<HTMLParagraphElement>(null);

  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (focusAfterStep.current) {
      panel.current?.querySelector<HTMLHeadingElement>("h1")?.focus();
      focusAfterStep.current = false;
    }
  }, [step]);
  useEffect(() => { if (error) errorPanel.current?.focus(); }, [error]);

  function go(next: Step) {
    setError(null);
    focusAfterStep.current = true;
    setStep(next);
  }
  function reset() {
    onClearProfile?.();
    setDetails(emptyDetails); setAccepted(false); setAcceptedAt(null); go("agreement");
  }
  function guest() {
    onClearProfile?.();
    setDetails(emptyDetails); setAccepted(false); setAcceptedAt(null); go("guest");
  }
  function continueAgreement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accepted) { setError("Read the draft agreement and check the acceptance box to try profile setup. You can also continue as a guest."); return; }
    setAcceptedAt(new Date().toISOString());
    go("profile");
  }
  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accepted || !acceptedAt) { go("agreement"); return; }
    if (!/^\d{1,3}$/.test(details.age) || Number(details.age) < 1 || Number(details.age) > 120) { setError("Enter an age between 1 and 120, using a whole number."); return; }
    if (!/^\d{1,2}$/.test(details.grade) || Number(details.grade) < 1 || Number(details.grade) > 12) { setError("Choose a grade from 1 through 12."); return; }
    if (!/^[0-9]{5}$/.test(details.zip)) { setError("Enter a ZIP code with exactly five digits."); return; }
    if (Number(details.age) < 13) {
      onClearProfile?.();
      go("guardian");
    } else {
      onPreviewComplete?.({ details: { ...details }, acceptedAt, agreementVersion });
      go("review");
    }
  }
  function change(field: keyof Details, value: string) { setError(null); setDetails(current => ({ ...current, [field]: value })); }

  const title = step === "agreement" ? "Your information. Your choice." : step === "profile" ? "A little about you." : step === "review" ? "Your profile preview." : step === "guardian" ? "Guardian approval needed." : "Explore at your own pace.";
  const activeIndex = step === "guest" ? -1 : step === "agreement" ? 0 : step === "profile" || step === "guardian" ? 1 : 2;

  return (
    <div className={styles.page} ref={panel}>
      <a href="#profile-demo-content" className={styles.skip}>Skip to content</a>
      {showBanner && <aside className={styles.banner} aria-label="Demo information"><FlaskConical size={17} aria-hidden="true" /><span><strong>Interactive demo</strong> · Use sample details. Nothing is saved to an account.</span></aside>}
      <div className={styles.frame}>
        <header className={styles.header}>
          <button type="button" className={styles.brand} aria-label="Restart ConnectPHL profile demo" onClick={reset}><BrandLogo /></button>
          <nav className={styles.headerActions} aria-label="Profile navigation">{homeHref && <Link href={homeHref} className={styles.restart}><ArrowLeft size={16} aria-hidden="true" />Back to categories</Link>}<button type="button" className={styles.restart} onClick={reset}>Start again <ArrowLeft size={16} aria-hidden="true" /></button></nav>
        </header>
        <main id="profile-demo-content" tabIndex={-1}>
          <nav aria-label="Smart Profile setup" className={styles.progress}>
            <ol>{["Agreement", "Your details", "Review"].map((label, index) => <li key={label} aria-current={step !== "guest" && index === activeIndex ? "step" : undefined}><span>{index < activeIndex ? <Check size={14} aria-hidden="true" /> : index + 1}</span>{label}</li>)}</ol>
          </nav>
          <div className={styles.intro}><p className={styles.eyebrow}>ConnectPHL Smart Profile</p><h1 tabIndex={-1}>{title}</h1><p>{step === "agreement" ? "Before sharing your details, take a moment to see how your Smart Profile would work." : step === "profile" ? "Try sample student details to see how setup feels. Please don’t enter real personal information." : step === "review" ? "This is a sample of the information you would review after setting up a Smart Profile." : step === "guardian" ? "The demo stops here for students under 13. It cannot verify a guardian or approve an account." : "You can browse without sharing eligibility details or accepting the profile agreement."}</p></div>

          <div className={styles.layout}>
            <section className={styles.card}>
              {step === "agreement" && <>
                <div className={styles.cardHeading}><FileText size={22} aria-hidden="true" /><div><h2>Sensitive-data agreement</h2><p>Sample version {agreementVersion} · Draft for team review</p></div></div>
                <p className={styles.draftNote}>This wording demonstrates the experience. It needs your team’s review, a support contact, and retention/deletion rules before it can become a live agreement.</p>
                <div className={styles.agreement} role="region" aria-label="Draft sensitive-data agreement" tabIndex={0}>
                  {sections.map(section => <section key={section.title}><h3>{section.title}</h3><p>{section.body}</p></section>)}
                </div>
                <form method="post" noValidate onSubmit={continueAgreement}>
                  <fieldset disabled={!ready} className={styles.fieldset}>
                    <legend className={styles.srOnly}>Agreement acceptance</legend>
                    <label className={styles.acceptance}><input type="checkbox" required checked={accepted} aria-describedby={`demo-agreement-help${error ? " demo-agreement-error" : ""}`} onChange={event => { setAccepted(event.target.checked); if (!event.target.checked) { setAcceptedAt(null); onClearProfile?.(); } setError(null); }} /><span>I have read this sample sensitive-data agreement and accept it <strong>for this demo</strong>.</span></label>
                    <p id="demo-agreement-help" className={styles.help}>This checkbox starts unchecked. Accepting it here does not record consent for a real account.</p>
                    {error && <p ref={errorPanel} id="demo-agreement-error" tabIndex={-1} role="alert" className={styles.error}>{error}</p>}
                    <button type="submit" className={styles.primary}>Continue to profile <ArrowRight size={18} aria-hidden="true" /></button>
                  </fieldset>
                </form>
                <button type="button" className={styles.guest} onClick={guest}>Continue as guest</button>
              </>}

              {step === "profile" && <>
                <div className={styles.cardHeading}><ShieldCheck size={23} aria-hidden="true" /><div><h2>Your eligibility details</h2><p>Age, grade, and a five-digit ZIP code</p></div></div>
                <button type="button" className={styles.sample} onClick={() => { setDetails({age: "16", grade: "10", zip: "19104"}); setError(null); }}>Use sample details</button>
                <form method="post" noValidate onSubmit={submitProfile}>
                  <fieldset className={styles.fields} disabled={!ready}>
                    <legend className={styles.srOnly}>Sample student profile</legend>
                    <div className={styles.columns}>
                      <div className={styles.field}><label htmlFor="demo-age">Age</label><input id="demo-age" type="number" min="1" max="120" step="1" required inputMode="numeric" autoComplete="off" value={details.age} onChange={e => change("age", e.target.value)} aria-describedby={error ? "demo-profile-error" : undefined} /></div>
                      <div className={styles.field}><label htmlFor="demo-grade">Grade</label><select id="demo-grade" required value={details.grade} onChange={e => change("grade", e.target.value)} aria-describedby={error ? "demo-profile-error" : undefined}><option value="">Choose a grade</option>{Array.from({length: 12}, (_, i) => <option key={i + 1} value={i + 1}>Grade {i + 1}</option>)}</select></div>
                    </div>
                    <div className={styles.field}><label htmlFor="demo-zip">ZIP code</label><input id="demo-zip" type="text" required maxLength={5} inputMode="numeric" autoComplete="off" value={details.zip} onChange={e => change("zip", e.target.value)} aria-describedby={`demo-zip-help${error ? " demo-profile-error" : ""}`} /><p id="demo-zip-help" className={styles.help}>Five digits only. No home address or precise location.</p></div>
                    <p className={styles.accepted}><CircleCheck size={17} aria-hidden="true" />Sample agreement accepted · {agreementVersion}</p>
                    {error && <p ref={errorPanel} id="demo-profile-error" tabIndex={-1} role="alert" className={styles.error}>{error}</p>}
                    <button type="submit" className={styles.primary}>Preview my profile <ArrowRight size={18} aria-hidden="true" /></button>
                  </fieldset>
                </form>
                <div className={styles.actions}><button type="button" onClick={() => go("agreement")}><ArrowLeft size={16} aria-hidden="true" />Review agreement</button><button type="button" onClick={guest}>Continue as guest</button></div>
              </>}

              {step === "review" && <>
                <div className={styles.resultIcon}><CircleCheck size={32} aria-hidden="true" /></div><h2>Your demo profile is ready</h2>
                <p className={styles.resultCopy}>Nothing has been saved to your account or Supabase. {homeHref ? "Your sample profile stays available while you navigate this demo. Reloading clears it." : "These details exist only while this demo page is open."}</p>
                <dl className={styles.receipt}><div><dt>Age</dt><dd>{Number(details.age)}</dd></div><div><dt>Grade</dt><dd>{Number(details.grade)}</dd></div><div><dt>ZIP code</dt><dd>{details.zip}</dd></div><div><dt>Sample agreement</dt><dd>{agreementVersion} · Accepted</dd></div></dl>
                {plannerHref ? <Link href={plannerHref} className={styles.primary}>Plan my free time <ArrowRight size={18} aria-hidden="true" /></Link> : <button type="button" className={styles.primary} onClick={guest}>Try guest browsing <ArrowRight size={18} aria-hidden="true" /></button>}
                <button type="button" className={styles.guest} onClick={() => go("profile")}>Back to sample details</button>
              </>}

              {step === "guardian" && <>
                <div className={styles.resultIcon}><ShieldCheck size={32} aria-hidden="true" /></div><h2>A guardian needs to approve first</h2><p className={styles.resultCopy}>In the live app, a trusted guardian-verification process must be completed before an under-13 profile can be created. This demo does not provide guardian approval.</p>
                <button type="button" className={styles.primary} onClick={guest}>Continue as guest <ArrowRight size={18} aria-hidden="true" /></button><button type="button" className={styles.guest} onClick={() => go("profile")}>Back to sample details</button>
              </>}

              {step === "guest" && <>
                <div className={styles.resultIcon}><BookOpen size={32} aria-hidden="true" /></div><h2>You’re exploring as a guest</h2><p className={styles.resultCopy}>No profile details or agreement acceptance were kept. Here’s a preview of your three main sections.</p>
                <div className={styles.categories}>{[{name: "Education", icon: BookOpen, text: "Tutoring, test prep, and academic support."}, {name: "Opportunities", icon: BriefcaseBusiness, text: "Internships, scholarships, and mentorships."}, {name: "Activities", icon: Palette, text: "Sports, arts, clubs, and after-school programs."}].map(item => <details key={item.name}><summary><item.icon size={19} aria-hidden="true" />{item.name}</summary><p>{item.text}</p></details>)}</div>
                {homeHref && <Link href={homeHref} className={styles.primary}>Browse categories <ArrowRight size={18} aria-hidden="true" /></Link>}
                <button type="button" className={homeHref ? styles.guest : styles.primary} onClick={reset}>Try profile setup again <ArrowRight size={18} aria-hidden="true" /></button>
              </>}
            </section>

            <aside className={styles.side} aria-label="Profile information">
              <h2>A small profile.<br /> A clearer next step.</h2>
              <ul><li><ShieldCheck size={21} aria-hidden="true" /><span><strong>Your decision</strong>Read the agreement before choosing to share details.</span></li><li><MapPin size={21} aria-hidden="true" /><span><strong>ZIP code only</strong>No precise GPS location or home address.</span></li><li><LockKeyhole size={21} aria-hidden="true" /><span><strong>Explore freely</strong>Guest browsing stays available.</span></li></ul>
              <LearningIllustration className={styles.illustration} />
              <p className={styles.sideNote}>Review demo only. The live agreement and privacy process still need your team’s approval.</p>
            </aside>
          </div>
          <noscript><p className={styles.error}>Enable JavaScript to try the demo. Profile forms stay disabled and do not submit your details.</p></noscript>
        </main>
        <footer className={styles.footer}><span>Draft for review · No account or database changes</span>{termsHref && <Link href={termsHref} className={styles.footerLink}>Terms &amp; Privacy</Link>}{plannerHref && <Link href={plannerHref} className={styles.footerLink}>Plan your free time</Link>}<span>Tech Nova · ConnectPHL</span></footer>
      </div>
    </div>
  );
}
