import { LoginForm } from "@/components/login-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { Suspense } from "react";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

async function Login({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const query = await searchParams;
  return <LoginForm nextHref={getSafeRedirectPath(typeof query.next === "string" ? query.next : undefined)} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return (
    <EntryScreen contentId="login-content">
      <AuthFrame showBackLink={false}>
        <Suspense fallback={<p>Loading sign in…</p>}><Login searchParams={searchParams} /></Suspense>
      </AuthFrame>
    </EntryScreen>
  );
}
