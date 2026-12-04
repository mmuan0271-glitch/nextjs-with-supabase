import { SignUpForm } from "@/components/sign-up-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { Suspense } from "react";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { createClient } from "@/lib/supabase/server";
import { loadSensitiveAgreement } from "@/lib/profiles/repository";
import { accountHref, signupDestination } from "@/lib/auth/journey";

export const metadata = { title: "Create account · ConnectPHL" };

type Query = Promise<{ next?: string | string[] }>;
async function Signup({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  const nextHref = signupDestination(typeof query.next === "string" ? query.next : undefined);
  let agreement = null;
  if (!IS_MAIN_APP_TERMS_DEMO) {
    try { agreement = await loadSensitiveAgreement(await createClient()); } catch { /* Keep guest access available. */ }
  }
  return <AuthFrame backHref={accountHref("login", nextHref)}><SignUpForm agreement={agreement} nextHref={nextHref} /></AuthFrame>;
}
export default function Page({ searchParams }: { searchParams: Query }) {
  return (
    <EntryScreen contentId="signup-content">
      <Suspense fallback={<p className="sr-only" role="status">Loading account creation…</p>}><Signup searchParams={searchParams} /></Suspense>
    </EntryScreen>
  );
}
