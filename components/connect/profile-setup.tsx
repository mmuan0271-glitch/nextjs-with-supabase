"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { DEMO_PERSONAS, type DemoPersona } from "@/lib/demo-personas";
import { DEMO_AGREEMENT_VERSION } from "@/lib/demo-agreement";
import { profileBrowseHref, profileHref, type JourneyReturn } from "@/lib/journey";
import { useMainAppDemo } from "./main-app-demo";
import styles from "./profile-setup.module.css";
import { previewRequest } from "@/lib/preview-request";
import { MatchingPreferencesEditor } from "./matching-preferences";
import { EMPTY_PREFERENCES, type MatchingPreferences } from "@/lib/matching";

function SampleDetails({ profile }: { profile: DemoPersona }) {
  return (
    <dl className={styles.summary}>
      <div><dt>Age</dt><dd>{profile.age}</dd></div>
      <div><dt>Grade</dt><dd>{profile.grade_level}</dd></div>
      <div><dt>ZIP code</dt><dd>{profile.zip_code}</dd></div>
    </dl>
  );
}

export function ProfileSetup({
  initialProfile,
  returnTo,
  startEditing = false,
  preferences = EMPTY_PREFERENCES,
}: {
  initialProfile?: DemoPersona;
  returnTo?: JourneyReturn;
  startEditing?: boolean;
  preferences?: MatchingPreferences;
}) {
  const router = useRouter();
  const demo = useMainAppDemo();
  const [selected, setSelected] = useState(initialProfile?.id ?? "student-15");
  const [accepted, setAccepted] = useState(false);
  const [saved, setSaved] = useState(initialProfile);
  const [editing, setEditing] = useState(startEditing || !initialProfile);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshing, refreshProfile] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const person = DEMO_PERSONAS.find(preset => preset.id === selected);
  const complete = !!saved && !editing;
  const saving = busy || refreshing;
  const guestHref = profileBrowseHref(returnTo);

  useEffect(() => { if (complete) heading.current?.focus(); }, [complete]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  async function saveProfile(clear = false) {
    if (saving || !demo.ready || (!clear && (!person || !accepted))) return;

    const startedAt = window.location.pathname + window.location.search;
    setError("");
    setBusy(true);
    try {
      const { response, result } = await previewRequest("/api/demo/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clear ? { action: "clear" } : {
          presetId: selected,
          accepted,
          agreementVersion: DEMO_AGREEMENT_VERSION,
        }),
      });
      if (!response.ok) throw new Error(result.error || "Your sample profile could not be updated.");
      refreshProfile(() => {
        setSaved(result.profile ?? undefined);
        setEditing(clear);
        if (clear) setAccepted(false);
        else demo.signIn();

        if (window.location.pathname + window.location.search === startedAt) {
          const destination = profileHref(returnTo?.href);
          if (destination !== startedAt) router.replace(destination, { scroll: false });
        }
        router.refresh();
      });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function resetEditor() {
    setSelected(saved?.id ?? "student-15");
    setAccepted(false);
    setError("");
  }

  function cancelEdit() {
    resetEditor();
    setEditing(false);
    router.replace(profileHref(returnTo?.href), { scroll: false });
  }

  const feedback = error && (
    <p id="profile-error" ref={errorRef} tabIndex={-1} className={styles.error} role="alert">{error}</p>
  );

  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <h1 ref={heading} className={styles.heading} tabIndex={-1}>{editing && saved ? "Edit Smart Profile" : "Smart Profile"}</h1>
        <p className={styles.intro}>{complete ? "Your sample profile is saved." : "See programs that fit your age, grade, and ZIP code. This preview uses sample details."}</p>

        {saved && complete ? (
          <>
            <section className={styles.card} aria-label="Saved profile">
              <SampleDetails profile={saved} />
              <button type="button" className={styles.secondary} onClick={() => { resetEditor(); setEditing(true); }}>Edit profile</button>
            </section>

            <div className={styles.actions}>
              <Link className={styles.primary} href={returnTo?.href ?? "/programs?category=all"}>{returnTo?.action ?? "Explore programs"}</Link>
            </div>

            <details className={styles.settings}>
              <summary>More options</summary>
              <MatchingPreferencesEditor key={saved.id} initial={preferences} />
              <div className={styles.settingsLinks}>
                <Link className={styles.secondary} href={profileHref("/moderation", true)}>Try the moderator demo</Link>
                <button type="button" className={styles.secondary} disabled={saving || !demo.ready} onClick={() => saveProfile(true)}>Remove sample profile</button>
              </div>
              {feedback}
            </details>
          </>
        ) : (
          <>
            <form method="post" className={styles.card} aria-busy={saving} onSubmit={event => { event.preventDefault(); void saveProfile(); }}>
              {person ? <SampleDetails profile={person} /> : (
                <p className={styles.notice} role="status">Student profiles are for ages 13–19 in grades 9–12.</p>
              )}

              <details className={styles.settings}>
                <summary>Change sample</summary>
                <div className={styles.field}>
                  <label htmlFor="sample-profile">Sample profile</label>
                  <select id="sample-profile" value={selected} disabled={saving || !demo.ready} onChange={event => {
                    setSelected(event.target.value);
                    setAccepted(false);
                    setError("");
                  }}>
                    {DEMO_PERSONAS.map(preset => <option key={preset.id} value={preset.id}>{preset.label}</option>)}
                    <option value="outside-school-range">Outside ages 13–19 / grades 9–12</option>
                  </select>
                </div>
              </details>

              {person && (
                <div className={styles.agreement}>
                  <Link href="/terms?from=profile" target="_blank" rel="noreferrer">Read the agreement<span className="sr-only"> (opens in a new tab)</span></Link>
                  <label className={styles.acceptance}>
                    <input type="checkbox" required checked={accepted} disabled={saving || !demo.ready} aria-describedby={error ? "profile-error" : undefined} onChange={event => { setAccepted(event.target.checked); setError(""); }} />
                    <span>I explicitly accept the sensitive-data agreement.</span>
                  </label>
                </div>
              )}

              {feedback}
              <button type="submit" className={styles.primary} disabled={saving || !demo.ready || !person}>{saving ? "Saving…" : "Save profile"}</button>
            </form>

            <div className={styles.actions}>
              {saved ? <button className={styles.secondary} type="button" disabled={saving} onClick={cancelEdit}>Cancel</button> : (
                <Link className={styles.secondary} href={guestHref}>Continue as guest</Link>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
