import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, Palette } from "lucide-react";
import { TeacherPortalShell } from "@/components/connect/teacher-portal-shell";
import { TeacherPortalSignIn } from "@/components/connect/teacher-portal-sign-in";
import { TeacherPortalPreview } from "@/components/connect/teacher-portal-preview";
import { LogoutButton } from "@/components/logout-button";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { createClient } from "@/lib/supabase/server";
import styles from "@/components/connect/teacher-portal.module.css";

export const metadata: Metadata = { title: "Teacher portal · ConnectPHL", robots: { index: false, follow: false } };

const categories = [
  { id: "education", title: "Education", description: "Tutoring, test prep and academic support", icon: BookOpen },
  { id: "opportunities", title: "Opportunities", description: "Internships, scholarships and mentorships", icon: BriefcaseBusiness },
  { id: "activities", title: "Activities", description: "Clubs, arts, sports and after-school programs", icon: Palette },
] as const;

function TeacherWorkspace() {
  return <div>
    <h1 className={styles.heading}>Teacher portal</h1>
    <p className={styles.intro}>Find Philadelphia programs to recommend to your students.</p>
    <nav className={styles.programs} aria-label="Program categories">
      {categories.map(({ id, title, description, icon: Icon }) =>
        <Link key={id} className={`${styles.card} ${styles.category}`} href={`/programs?category=${id}`}>
          <strong><Icon size={21} aria-hidden="true" />{title}<ArrowUpRight size={16} aria-hidden="true" /></strong>
          <span>{description}</span>
        </Link>
      )}
    </nav>
    {!IS_MAIN_APP_TERMS_DEMO && <div className="mt-6"><LogoutButton className={styles.button} teacherSession /></div>}
  </div>;
}

async function ConnectedTeacherPortal() {
  await connection();
  let signedIn = false;
  try {
    const client = await createClient();
    const { data: identity, error: identityError } = await client.auth.getUser();
    signedIn = !identityError && !!identity.user;
    if (signedIn) {
      const { data, error } = await client.rpc("auth_session_status");
      if (!error && data?.verified === true && data.account_type === "teacher" && data.approval_status === "approved") {
        return <TeacherWorkspace />;
      }
    }
  } catch (error) {
    unstable_rethrow(error);
  }
  return <TeacherPortalSignIn accessRejected={signedIn} />;
}

export default function TeacherPage() {
  return <TeacherPortalShell>
    {IS_MAIN_APP_TERMS_DEMO ? <TeacherPortalPreview><TeacherWorkspace /></TeacherPortalPreview>
      : <Suspense fallback={<p role="status">Checking teacher access…</p>}><ConnectedTeacherPortal /></Suspense>}
  </TeacherPortalShell>;
}
