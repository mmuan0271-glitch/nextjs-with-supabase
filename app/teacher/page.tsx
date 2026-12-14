import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInEntry } from "@/components/connect/sign-in-entry";
import { TeacherPortalPreview } from "@/components/connect/teacher-portal-preview";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { createClient } from "@/lib/supabase/server";
import { CATEGORY_LABELS } from "@/lib/journey";

export const metadata: Metadata = { title: "Teacher portal · ConnectPHL" };

function TeacherWorkspace() {
  return <div className="auth-form">
    <h1 className="auth-heading">Teacher portal</h1>
    <p className="auth-intro">Find Philadelphia programs to recommend to your students.</p>
    <ul className="mt-5 grid gap-2">
      {Object.entries(CATEGORY_LABELS).map(([id, label]) => <li key={id}>
        <Link className="auth-link inline-flex min-h-11 items-center font-bold" href={`/programs?category=${id}`}>Browse {label}</Link>
      </li>)}
    </ul>
  </div>;
}

async function ConnectedTeacherPortal() {
  await connection();
  try {
    const client = await createClient();
    const { data: identity, error: identityError } = await client.auth.getUser();
    if (!identityError && identity.user) {
      // The broker verifies the current session and the administrator's approval.
      const { data, error } = await client.rpc("auth_session_status");
      if (!error && data?.verified === true && data.account_type === "teacher" && data.approval_status === "approved") {
        return <TeacherWorkspace />;
      }
    }
  } catch (error) {
    unstable_rethrow(error);
  }
  return <div className="auth-form">
    <h1 className="auth-heading">Teacher access</h1>
    <p className="auth-intro">Ask your school or a ConnectPHL administrator for approval. Opening the teacher portal also requires a verified email-code session.</p>
    <Link className="auth-link mt-5 inline-flex min-h-11 items-center" href="/home">Browse programs as a guest</Link>
  </div>;
}

export default function TeacherPage() {
  return <SignInEntry backHref="/auth/login">
    {IS_MAIN_APP_TERMS_DEMO ? <TeacherPortalPreview><TeacherWorkspace /></TeacherPortalPreview>
      : <Suspense fallback={<p role="status">Checking teacher access…</p>}><ConnectedTeacherPortal /></Suspense>}
  </SignInEntry>;
}
