"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, EntryScreen } from "./entry-layout";
import { DEMO_PERSONAS, type DemoPersona } from "@/lib/demo-personas";
import { DEMO_AGREEMENT_VERSION } from "@/lib/demo-agreement";
import styles from "./signup-consent-demo.module.css";
import { useMainAppDemo } from "./main-app-demo";

export function ProfileSetup({ initialProfile }: { initialProfile?: DemoPersona }) {
  const router = useRouter();
  const demo = useMainAppDemo();
  const [selected, setSelected] = useState(initialProfile?.id ?? "student-15");
  const [accepted, setAccepted] = useState(!!initialProfile);
  const [saved, setSaved] = useState(initialProfile);
  const [editing, setEditing] = useState(!initialProfile);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const person = DEMO_PERSONAS.find(p => p.id === selected);
  async function send(clear = false) {
    setError(""); setBusy(true);
    try {
      const response = await fetch("/api/demo/profile", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clear ? { action: "clear" } : { presetId: selected, accepted, agreementVersion: DEMO_AGREEMENT_VERSION }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your sample profile could not be updated.");
      setSaved(result.profile ?? undefined); setEditing(clear); if (clear) setAccepted(false);
      if (!clear) demo.signIn();
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return <EntryScreen contentId="profile-content"><AuthFrame>
    <h1 className="auth-heading">Your Smart Profile</h1>
    <p className="auth-intro">Find programs that fit your age, grade, and area.</p>
    <p className={styles.note}>Preview only: choose fictional sample details. Your selection lasts up to one hour in this browser. No real student profile is saved to Supabase.</p>
    {!editing && saved ? <div className="auth-fields">
      <h2 className="auth-label">Sample profile saved for this preview</h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm"><dt>Age</dt><dd>{saved.age}</dd><dt>Grade</dt><dd>{saved.grade_level}</dd><dt>ZIP code</dt><dd>{saved.zip_code}</dd><dt>Agreement</dt><dd>{DEMO_AGREEMENT_VERSION} · accepted for the demo</dd></dl>
      <Link href="/programs?category=education" className="auth-primary">Find programs</Link>
      <button type="button" className="auth-guest-link" onClick={() => { setEditing(true); setAccepted(false); }}>Edit sample profile</button>
      <button type="button" className="auth-guest-link" disabled={busy} onClick={() => send(true)}>Remove sample profile</button>
    </div> : <form method="post" onSubmit={e => { e.preventDefault(); void send(); }} className="auth-fields">
      <div className="auth-field"><label className="auth-label" htmlFor="sample-profile">Sample account</label>
        <select id="sample-profile" className="auth-input" value={selected} onChange={e => { setSelected(e.target.value); setAccepted(false); setError(""); }}>
          {DEMO_PERSONAS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          <option value="student-12">Student under 13 · guardian approval needed</option>
        </select>
      </div>
      {person ? <>
        <div className="auth-field"><label className="auth-label" htmlFor="profile-age">Age</label><input id="profile-age" className="auth-input" readOnly value={person.age} /></div>
        <div className="auth-field"><label className="auth-label" htmlFor="profile-grade">Grade</label><input id="profile-grade" className="auth-input" readOnly value={person.grade_level} /></div>
        <div className="auth-field"><label className="auth-label" htmlFor="profile-zip">Five-digit ZIP code</label><input id="profile-zip" className="auth-input" readOnly value={person.zip_code} /></div>
      </> : <p className={styles.note}>A guardian must approve before an under-13 profile can be created. This demo does not provide guardian verification. You can still browse as a guest.</p>}
      <section className={styles.agreement}><h2>Terms &amp; Privacy Agreement</h2>
        <Link href="/terms" className={styles.readLink}>Read Terms &amp; Privacy</Link>
        <label className={styles.acceptance}><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />
          <span>I explicitly accept the sensitive-data agreement for this sample profile.</span></label>
        <p className={styles.hint}>This is draft wording for the demo, not a published legal agreement.</p>
      </section>
      <button type="submit" className="auth-primary" disabled={busy}>{busy ? "Updating…" : "Save sample profile"}</button>
    </form>}
    {error && <p className="auth-error" role="alert">{error}</p>}
    <p className="auth-guest"><Link href="/home" className="auth-guest-link">Back to home</Link><Link href="/programs?category=education" className="auth-guest-link">Browse programs</Link><Link href="/study-groups" className="auth-guest-link">Study groups</Link></p>
  </AuthFrame></EntryScreen>;
}
