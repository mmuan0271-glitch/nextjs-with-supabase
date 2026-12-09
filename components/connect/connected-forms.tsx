"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/lib/mvp/actions";
import styles from "./study-groups.module.css";
import { AvailabilityPlanner } from "./availability-planner";
import { useJourney } from "./journey-navigation";
import Link from "next/link";
import {studyGroupStarter} from "@/lib/study-group-starters";
import { isStudentGrade, STUDENT_GRADES } from "@/lib/auth/student-eligibility";

export type ConnectedAction = (form: FormData) => Promise<ActionResult>;

export function ConnectedForm({ action, label, children, once = false, successHref, className = styles.form, submitClassName = styles.button }: {
  action: ConnectedAction; label: string; children?: ReactNode; once?: boolean; successHref?: string;
  className?: string; submitClassName?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [slow, setSlow] = useState(false);
  const active = useRef(false);
  const error = useRef<HTMLParagraphElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  useEffect(() => {
    if (!busy) { setSlow(false); return; }
    const timer = setTimeout(() => setSlow(true), 12000);
    return () => clearTimeout(timer);
  }, [busy]);
  useEffect(() => { if (result && !result.ok) error.current?.focus(); }, [result]);
  return <form method="post" className={className} aria-busy={busy} onSubmit={async event => {
    event.preventDefault();
    if (!ready || busy || once && result?.ok) return;
    const form = new FormData(event.currentTarget);
    setBusy(true); setResult(null);
    try {
      // datetime-local uses the student's device timezone; send an unambiguous
      // instant and display saved meetings in Philadelphia time on the server.
      if (form.has("meetingAt")) {
        const date = new Date(String(form.get("meetingAt")));
        if (!Number.isFinite(date.valueOf())) throw new Error("Choose a valid future meeting time.");
        form.set("meetingAt", date.toISOString());
      }
      const next = await action(form);
      setResult(next);
      if (next.ok && active.current) {
        if (next.groupId) router.push(`/study-groups/${next.groupId}`);
        else if (successHref) router.replace(successHref);
        router.refresh();
      }
    } catch { setResult({ ok: false, message: "We couldn’t confirm that change. Check this page after reloading before submitting again." }); }
    finally { setBusy(false); }
  }}>
    <fieldset disabled={!ready || busy || once && !!result?.ok} className="grid min-w-0 gap-4">{children}</fieldset>
    {result && <p ref={error} tabIndex={-1} className={result.ok ? styles.success : styles.error} role={result.ok ? "status" : "alert"}>{result.message}</p>}
    {slow && <p className={styles.note} role="status">This is taking longer than expected. You can <Link className={styles.link} href="/home">return Home</Link>. Check this page before submitting again.</p>}
    <button className={submitClassName} type="submit" disabled={!ready || busy || once && !!result?.ok}>{busy ? "Saving…" : once && result?.ok ? "Sent" : label}</button>
    <noscript><p>Enable JavaScript to save changes. You can still browse programs without an account.</p></noscript>
  </form>;
}

export function ConnectedGroupFields({ grade,starterId }: { grade: number;starterId?:string }) {
  const [mode, setMode] = useState("online");
  const starter=studyGroupStarter(starterId);
  const grades = isStudentGrade(grade) ? STUDENT_GRADES : Array.from({ length: 12 }, (_, index) => index + 1);
  return <>
    <p className={styles.note}>Choose a public meeting place or an online meeting. Never enter a student’s home address. New groups need moderator approval before other students can join.</p>
    <div className={styles.field}><label htmlFor="connected-title">Group title</label><input id="connected-title" name="title" required minLength={3} maxLength={120} placeholder="Algebra study circle" defaultValue={starter?.title}/></div>
    <div className={styles.field}><label htmlFor="connected-subject">Subject</label><input id="connected-subject" name="subject" required minLength={2} maxLength={100} placeholder="Mathematics" defaultValue={starter?.subject}/></div>
    <div className={styles.field}><label htmlFor="connected-description">Description (optional)</label><textarea id="connected-description" name="description" maxLength={2000} defaultValue={starter?.description}/></div>
    <div className={styles.fields}>
      <div className={styles.field}>
        <label htmlFor="connected-grade-min">Minimum grade</label>
        <select id="connected-grade-min" name="gradeMin" required defaultValue={grade}>
          <option value="" disabled>Choose grade</option>
          {grades.map(value => <option key={value} value={value}>Grade {value}</option>)}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="connected-grade-max">Maximum grade</label>
        <select id="connected-grade-max" name="gradeMax" required defaultValue={grade}>
          <option value="" disabled>Choose grade</option>
          {grades.map(value => <option key={value} value={value}>Grade {value}</option>)}
        </select>
      </div>
    </div>
    <div className={styles.field}><label htmlFor="connected-meeting">Meeting time (your device timezone)</label><input id="connected-meeting" name="meetingAt" type="datetime-local" required /></div>
    <div className={styles.fields}>
      <div className={styles.field}><label htmlFor="connected-duration">Duration (minutes)</label><input id="connected-duration" name="durationMinutes" type="number" required min={15} max={240} defaultValue={60} /></div>
      <div className={styles.field}><label htmlFor="connected-capacity">Maximum members</label><input id="connected-capacity" name="maxMembers" type="number" required min={2} max={30} defaultValue={8} /></div>
    </div>
    <div className={styles.field}><label htmlFor="connected-mode">How will you meet?</label><select id="connected-mode" name="deliveryMode" value={mode} onChange={event => setMode(event.target.value)}><option value="online">Online</option><option value="in_person">In person</option><option value="hybrid">Hybrid</option></select></div>
    {mode !== "online" && <div className={styles.field}><label htmlFor="connected-location">Public meeting place</label><input id="connected-location" name="locationDetails" required minLength={3} maxLength={500} /></div>}
    {mode !== "in_person" && <div className={styles.field}><label htmlFor="connected-link">HTTPS meeting link</label><input id="connected-link" name="meetingUrl" type="url" required pattern="https://.*" /></div>}
  </>;
}

export function ConnectedPlannerForm({ initialSlots = [], saveAction, accountNotice }: {
  initialSlots?: string[];
  saveAction?: ConnectedAction;
  accountNotice?: string;
}) {
  const { category, deviceSlots, setDeviceSlots } = useJourney();
  const matchesHref = "/programs?category=all&match=schedule";
  return (
    <AvailabilityPlanner
      termsHref="/terms"
      profileHref="/profile?next=%2Fplanner"
      programsHref={`/programs?category=${category}`}
      homeLabel="Back to home"
      draftSlots={saveAction ? initialSlots : deviceSlots ?? undefined}
      matchesHref={saveAction ? undefined : matchesHref}
      onDraftChange={saveAction ? undefined : setDeviceSlots}
      deviceStorage={!saveAction}
      accountNotice={accountNotice}
      renderProfileSave={saveAction && (slots => (
        <ConnectedForm action={saveAction} label="Save hours and find programs" successHref={slots.length ? matchesHref : undefined}>
          <input type="hidden" name="slots" value={JSON.stringify(slots)} />
          <p className={styles.note}>Your hours are saved in your private profile.</p>
        </ConnectedForm>
      ))}
    />
  );
}
