"use client";

import { useActionState, useEffect, useState } from "react";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import type { TeacherReview, TeacherReviewDecision, TeacherReviewResult } from "@/lib/auth/teacher-access-types";
import { readTeacherPreviewDecision, writeTeacherPreviewDecision } from "@/lib/auth/teacher-preview";
import styles from "./teacher-portal.module.css";

const labels: Record<TeacherReviewDecision, string> = {
  pending: "Awaiting review",
  approved: "Approved",
  rejected: "Denied",
  revoked: "Revoked",
};
const sampleReview: TeacherReview = { school_email: "teacher@example.test", status: "approved" };

export function TeacherReviewBoard({ reviews = [], review }: {
  reviews?: TeacherReview[];
  review?: (previous: TeacherReviewResult, formData: FormData) => Promise<TeacherReviewResult>;
}) {
  const demo = IS_MAIN_APP_TERMS_DEMO;
  const [demoStatus, setDemoStatus] = useState<TeacherReviewDecision>(sampleReview.status);
  const [decision, setDecision] = useState("");
  useEffect(() => { if (demo) setDemoStatus(readTeacherPreviewDecision()); }, [demo]);
  const [result, submit, saving] = useActionState<TeacherReviewResult, FormData>(async (previous, data) => {
    if (demo) {
      const choice = data.get("decision");
      if (choice !== "approved" && choice !== "rejected" && choice !== "revoked") {
        return { message: "Choose a decision.", error: true };
      }
      if (choice === "approved" && data.get("verified") !== "on") {
        return { message: "Confirm you verified the educator with their school.", error: true };
      }
      setDemoStatus(choice);
      writeTeacherPreviewDecision(choice);
      return { message: `Sample decision saved. ${labels[choice]}.` };
    }
    if (!review) return { message: "Administrator review is unavailable.", error: true };
    return review(previous, data);
  }, { message: "" });
  const visibleReviews = demo ? [{ ...sampleReview, status: demoStatus }] : reviews;

  return <div className={styles.columns}>
    <section className={styles.card} aria-labelledby="teacher-review-title">
      <h1 id="teacher-review-title" className={styles.heading}>Review teacher access</h1>
      <p className={styles.intro}>Confirm the educator’s identity with their school before approving the account.</p>
      {demo && <p className={styles.status}>Sample administrator view</p>}
      <form className={styles.form} action={submit} aria-busy={saving}>
        <div className="auth-field">
          <label className="auth-label" htmlFor="review-email">Educator’s school email</label>
          <input className="auth-input" id="review-email" name="email" type="email" required maxLength={254}
            defaultValue={demo ? sampleReview.school_email : undefined} readOnly={demo} />
        </div>
        <div className="auth-field">
          <label className="auth-label" htmlFor="teacher-review-decision">Decision</label>
          <select className="auth-input" id="teacher-review-decision" name="decision" value={decision}
            onChange={event => setDecision(event.target.value)} required>
            <option value="">Choose a decision</option>
            <option value="approved">Approve access</option>
            <option value="rejected">Deny access</option>
            <option value="revoked">Revoke access</option>
          </select>
        </div>
        {decision === "approved" && <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="verified" className="mt-1 h-5 w-5 shrink-0" required />
          I verified this educator and their email with the school.
        </label>}
        <button className={styles.button} type="submit" disabled={saving}>{saving ? "Saving…" : "Save decision"}</button>
        {result.message && <p role={result.error ? "alert" : "status"} className={result.error ? "auth-error" : styles.status}>{result.message}</p>}
      </form>
    </section>
    <section className={styles.support} aria-labelledby="teacher-reviews-list">
      <h2 id="teacher-reviews-list">Recent decisions</h2>
      {visibleReviews.length ? <ul className={styles.reviewList}>
        {visibleReviews.map(({ school_email, status }) => <li key={school_email}>{school_email}<span>{labels[status]}</span></li>)}
      </ul> : <p>Teacher decisions will appear here after review.</p>}
    </section>
  </div>;
}
