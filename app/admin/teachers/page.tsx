import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TeacherPortalShell } from "@/components/connect/teacher-portal-shell";
import { TeacherReviewBoard } from "@/components/connect/teacher-review-board";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { reviewTeacherAccess } from "@/lib/auth/teacher-review-actions";
import styles from "@/components/connect/teacher-portal.module.css";

export const metadata: Metadata = { title: "Teacher access review · ConnectPHL", robots: { index: false, follow: false } };

async function AdministratorReview() {
  await connection();
  let authenticated = false;
  try {
    const client = await createClient();
    const { data: identity, error: identityError } = await client.auth.getUser();
    if (!identityError && identity.user) {
      authenticated = true;
      const { data, error } = await client.rpc("teacher_portal_reviews");
      if (!error && Array.isArray(data)) {
        return <>
          <TeacherReviewBoard reviews={data} review={reviewTeacherAccess.bind(null, identity.user.id)} />
          <div className="mt-6"><LogoutButton className={styles.button} /></div>
        </>;
      }
    }
  } catch (error) {
    unstable_rethrow(error);
  }
  return <section className={styles.card}>
    <h1 className={styles.heading}>Administrator access</h1>
    <p className={styles.intro}>Teacher approvals are available to authorized ConnectPHL administrators.</p>
    <Link className={`mt-5 ${styles.link}`} href="/auth/login?view=form&next=%2Fadmin%2Fteachers">
      {authenticated ? "Sign in with an administrator account" : "Sign in"}
    </Link>
  </section>;
}

export default function TeacherReviewPage() {
  return <TeacherPortalShell backHref="/teacher" backLabel="Teacher sign in">
    {IS_MAIN_APP_TERMS_DEMO ? <TeacherReviewBoard />
      : <Suspense fallback={<p role="status">Checking administrator access…</p>}><AdministratorReview /></Suspense>}
  </TeacherPortalShell>;
}
