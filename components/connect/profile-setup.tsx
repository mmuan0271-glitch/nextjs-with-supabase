"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, CheckCheck, Compass, ExternalLink, ShieldCheck, UsersRound } from "lucide-react";
import { BrandLogo } from "./entry-layout";
import { DEMO_PERSONAS, type DemoPersona } from "@/lib/demo-personas";
import { DEMO_AGREEMENT_VERSION } from "@/lib/demo-agreement";
import { CATEGORY_LABELS, profileHref, type JourneyReturn } from "@/lib/journey";
import { useMainAppDemo } from "./main-app-demo";
import { useJourney } from "./journey-navigation";
import styles from "./profile-setup.module.css";
import { previewRequest } from "@/lib/preview-request";
import {MatchingPreferencesEditor} from "./matching-preferences";
import {EMPTY_PREFERENCES,MATCHING_GOALS,type MatchingPreferences} from "@/lib/matching";

export function ProfileSetup({ initialProfile, returnTo, startEditing = false,preferences=EMPTY_PREFERENCES }: {
  initialProfile?: DemoPersona; returnTo?: JourneyReturn; startEditing?: boolean;preferences?:MatchingPreferences;
}) {
  const router = useRouter();
  const demo = useMainAppDemo();
  const { category } = useJourney();
  const [selected, setSelected] = useState(initialProfile?.id ?? "student-15");
  const [accepted, setAccepted] = useState(!!initialProfile && !startEditing);
  const [saved, setSaved] = useState(initialProfile);
  const [editing, setEditing] = useState(startEditing || !initialProfile);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const person = DEMO_PERSONAS.find(p => p.id === selected);
  useEffect(() => { if (saved && !editing) heading.current?.focus(); }, [saved, editing]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  async function send(clear = false) {
    if (busy || !demo.ready) return;
    const startedAt = window.location.pathname + window.location.search;
    setError(""); setBusy(true);
    try {
      const { response, result } = await previewRequest("/api/demo/profile", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clear ? { action: "clear" } : { presetId: selected, accepted, agreementVersion: DEMO_AGREEMENT_VERSION }) });
      if (!response.ok) throw new Error(result.error || "Your sample profile could not be updated.");
      setSaved(result.profile ?? undefined); setEditing(clear); if (clear) setAccepted(false);
      if (!clear) demo.signIn();
      if (window.location.pathname + window.location.search === startedAt) router.replace(profileHref(returnTo?.href), { scroll: false });
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); }
  }

  const complete = !!saved && !editing;
  return <div className={styles.page}>
    <a href="#profile-main" className={styles.skip}>Skip to profile</a>
    <div className={styles.frame}>
      <header className={styles.header}>
        <Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
        <Link href={returnTo?.href ?? "/home"} className={styles.back}><ArrowLeft size={16} aria-hidden="true" />{returnTo?.label ?? "Back to home"}</Link>
      </header>
      <main id="profile-main" tabIndex={-1}>
        <ol className={styles.steps} aria-label="Profile journey">
          <li aria-current={!complete ? "step" : undefined}><span>{complete ? <Check size={14} aria-hidden="true" /> : "1"}</span>Your Smart Profile</li>
          <li aria-current={complete ? "step" : undefined}><ArrowRight size={14} aria-hidden="true" /><span>2</span>Your next step</li>
        </ol>
        {complete ? <>
          <div className={styles.successHero}>
            <div><p className={styles.eyebrow}><CheckCheck size={17} aria-hidden="true" />All set for this preview</p>
              <h1 ref={heading} tabIndex={-1}>Your profile is ready.</h1>
              <p className={styles.intro}>Your sample details are ready. Choose what you’d like to explore next.</p>
            </div>
            <div className={styles.summary}>
              <span className={styles.summaryIcon}><ShieldCheck size={24} aria-hidden="true" /></span>
              <div><p className={styles.summaryTitle}>Your Smart Profile</p>
                <p>Age {saved.age} · Grade {saved.grade_level} · ZIP {saved.zip_code}</p>
                <p className={styles.agreementReceipt}>Draft agreement accepted for this demo</p>
                <button type="button" aria-label="Edit sample profile" onClick={() => { setSelected(saved.id); setEditing(true); setAccepted(false); setError(""); }}>Edit profile</button>
              </div>
            </div>
          </div>
          <MatchingPreferencesEditor key={saved.id} initial={preferences}/>
          {preferences.goal&&<p className={styles.contextHint}>Your goal: {MATCHING_GOALS.find(goal=>goal.id===preferences.goal)?.name}. <Link href={`/programs?category=${MATCHING_GOALS.find(goal=>goal.id===preferences.goal)?.category??"education"}`}>Explore options for this goal</Link></p>}
          {returnTo && <section className={styles.returnCard} aria-label="Continue where you left off">
            <div><p className={styles.eyebrow}>Right where you left off</p><h2>Let’s keep going.</h2>
              <p>Your sample profile is ready to use. Continue to the page you came from.</p></div>
            <Link href={returnTo.href} className={styles.primary}>{returnTo.action}<ArrowRight size={18} aria-hidden="true" /></Link>
          </section>}
          <section className={styles.nextSection} aria-labelledby="next-heading">
            <p className={styles.eyebrow}>There’s more than one way to start</p><h2 id="next-heading">Choose your next step.</h2>
            <div className={styles.nextGrid}>
              <Link href={`/programs?category=${category}`} className={styles.nextCard}>
                <span className={styles.icon}><Compass size={25} aria-hidden="true" /></span>
                <h3>Explore programs</h3><p>Education, opportunities, and activities for your sample profile.</p><span className={styles.cardAction}>See my options<ArrowRight size={17} aria-hidden="true" /></span>
              </Link>
              <Link href="/planner" className={styles.nextCard}>
                <span className={styles.icon}><CalendarDays size={25} aria-hidden="true" /></span>
                <h3>Plan your week</h3><p>Choose your free hours before you explore.</p><span className={styles.cardAction}>Open my calendar<ArrowRight size={17} aria-hidden="true" /></span>
              </Link>
              <Link href="/study-groups" className={styles.nextCard}>
                <span className={styles.icon}><UsersRound size={25} aria-hidden="true" /></span>
                <h3>Find a study group</h3><p>Join a group for your grade or start one of your own.</p><span className={styles.cardAction}>Browse study groups<ArrowRight size={17} aria-hidden="true" /></span>
              </Link>
            </div>
            <nav className={styles.categoryShortcuts} aria-label="Go directly to a program category">
              <span>Know what you’re looking for?</span>{Object.entries(CATEGORY_LABELS).map(([id,label]) => <Link key={id} href={`/programs?category=${id}`}>{label}<ArrowRight size={14} aria-hidden="true" /></Link>)}
            </nav>
          </section>
          <details className={styles.demoControls}><summary>Preview controls</summary>
            <p>This profile uses fictional details in this browser for up to one hour. Removing it keeps guest browsing available.</p>
            <div><button type="button" disabled={busy || !demo.ready} onClick={() => send(true)}>Remove sample profile</button><Link href={profileHref("/moderation",true)}>Try the moderator demo</Link></div>
          </details>
        </> : <div className={styles.setupGrid}>
          <section className={styles.setupIntro}>
            <p className={styles.eyebrow}>A little about you. A better starting point.</p>
            <h1 ref={heading} tabIndex={-1}>{saved ? "Update your Smart Profile." : "Make your next step yours."}</h1>
            <p className={styles.intro}>Your age, grade, and five-digit ZIP code help show programs that fit. You can always explore as a guest.</p>
            <ul className={styles.benefits}>
              <li><Check size={17} aria-hidden="true" /><span>Find programs for your age and grade.</span></li>
              <li><Check size={17} aria-hidden="true" /><span>See a warning when a program has ZIP restrictions.</span></li>
              <li><Check size={17} aria-hidden="true" /><span>Join study groups with students in your grade range.</span></li>
            </ul>
            <p className={styles.previewNote}><BookOpen size={18} aria-hidden="true" /><span>Sample details only. No real student data is collected.</span></p>
            {returnTo && <p className={styles.contextHint}>After saving, you can {returnTo.action.toLowerCase()}.</p>}
            {saved ? <button type="button" className={styles.guestLink} onClick={() => { setSelected(saved?.id ?? "student-15"); setEditing(false); setError(""); router.replace(profileHref(returnTo?.href), { scroll: false }); }}>Cancel changes<ArrowRight size={16} aria-hidden="true" /></button> : <Link href={returnTo?.href ?? "/programs?category=education"} className={styles.guestLink}>Keep exploring without a profile<ArrowRight size={16} aria-hidden="true" /></Link>}
          </section>
          <form method="post" onSubmit={e => { e.preventDefault(); void send(); }} className={styles.form} aria-busy={busy}>
            <h2>{saved ? "Your updated details" : "Start with a sample profile"}</h2>
            <p className={styles.formIntro}>Choose an example to see how matching changes.</p>
            <div className={styles.field}><label htmlFor="sample-profile">Sample account</label>
              <select id="sample-profile" value={selected} disabled={busy || !demo.ready} onChange={e => { setSelected(e.target.value); setAccepted(false); setError(""); }}>
                {DEMO_PERSONAS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                <option value="outside-school-range">Outside ages 13–19 / grades 9–12</option>
              </select>
            </div>
            {person ? <div className={styles.sampleFields}>
              <div className={styles.field}><label htmlFor="profile-age">Age</label><input id="profile-age" readOnly value={person.age} tabIndex={-1} /></div>
              <div className={styles.field}><label htmlFor="profile-grade">Grade</label><input id="profile-grade" readOnly value={person.grade_level} tabIndex={-1} /></div>
              <div className={styles.field}><label htmlFor="profile-zip">ZIP code</label><input id="profile-zip" readOnly value={person.zip_code} tabIndex={-1} /></div>
            </div> : <p className={styles.previewNote}>Student accounts require ages 13–19 and grades 9–12. You can continue browsing as a guest.</p>}
            <section className={styles.agreement} aria-labelledby="profile-agreement-title">
              <h3 id="profile-agreement-title"><ShieldCheck size={18} aria-hidden="true" />Your information. Your choice.</h3>
              <Link href="/terms?from=profile" target="_blank" rel="noreferrer" aria-label="Read Terms & Privacy, opens in a new tab">Read Terms &amp; Privacy<ExternalLink size={13} aria-hidden="true" /></Link>
              <label className={styles.acceptance}><input type="checkbox" checked={accepted} disabled={busy || !demo.ready} aria-describedby={error ? "profile-error" : "profile-agreement-help"} onChange={e => { setAccepted(e.target.checked); setError(""); }} />
                <span>I explicitly accept the sensitive-data agreement for this sample profile.</span></label>
              <p id="profile-agreement-help">Draft wording for this preview. Acceptance applies to sample data only.</p>
            </section>
            {error && <p id="profile-error" ref={errorRef} tabIndex={-1} className={styles.error} role="alert">{error}</p>}
            <button type="submit" className={styles.primary} disabled={busy || !demo.ready}>{busy ? "Saving…" : "Save sample profile"}<ArrowRight size={18} aria-hidden="true" /></button>
            <p className={styles.afterSave}>Next: choose programs, plan your week, or find a study group.</p>
          </form>
        </div>}
      </main>
      <footer className={styles.footer}><Link href="/home">Home</Link><Link href="/terms?from=profile">Terms &amp; Privacy</Link><span>Tech Nova · ConnectPHL</span></footer>
    </div>
  </div>;
}
