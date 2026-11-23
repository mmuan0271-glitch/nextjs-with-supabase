import { LoginForm } from "@/components/login-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { Suspense } from "react";
import { signInDestination } from "@/lib/auth/journey";

async function Login({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const query = await searchParams;
  return <LoginForm nextHref={signInDestination(typeof query.next === "string" ? query.next : undefined)} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return (
    <EntryScreen contentId="login-content">
      <AuthFrame backHref="/home" backLabel="Back to welcome">
        <Suspense fallback={<p>Loading sign in…</p>}><Login searchParams={searchParams} /></Suspense>
      </AuthFrame>
    </EntryScreen>
  );
}
