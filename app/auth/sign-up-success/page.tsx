import { MainAppDemoSignupSuccess } from "@/components/connect/main-app-demo";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { ConfirmationResendForm } from "@/components/connect/confirmation-resend-form";
import Link from "next/link";
import { Suspense } from "react";
import { accountHref, signupDestination } from "@/lib/auth/journey";

type Query = Promise<{ next?: string | string[] }>;
async function Success({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  const nextHref = signupDestination(typeof query.next === "string" ? query.next : undefined);
  if (!IS_MAIN_APP_TERMS_DEMO) return <EntryScreen contentId="signup-complete"><AuthFrame backHref={accountHref("login", nextHref)}>
    <h1 className="auth-heading">Check your email</h1><p className="auth-intro">Confirm your ConnectPHL account</p>
    <p className="mt-3 text-sm leading-relaxed">If this address is eligible for a new account, you’ll receive a confirmation link. Open it in this browser, then complete your private Smart Profile.</p>
    <ConfirmationResendForm nextHref={nextHref} />
    <p className="auth-switch"><Link className="auth-link" href={accountHref("login", nextHref)}>Sign in</Link></p><p className="auth-guest"><Link className="auth-guest-link" href="/home">Continue as guest</Link></p>
  </AuthFrame></EntryScreen>;
  return <MainAppDemoSignupSuccess nextHref={nextHref} />;
}

export default function Page({ searchParams }: { searchParams: Query }) {
  return <Suspense fallback={<p className="p-6">Loading your next step…</p>}><Success searchParams={searchParams} /></Suspense>;
}
