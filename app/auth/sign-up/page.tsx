import { SignUpForm } from "@/components/sign-up-form";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { Suspense } from "react";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { createClient } from "@/lib/supabase/server";
import { loadSensitiveAgreement } from "@/lib/profiles/repository";

async function Signup() {
  if (IS_MAIN_APP_TERMS_DEMO) return <SignUpForm />;
  let agreement = null;
  try { agreement = await loadSensitiveAgreement(await createClient()); } catch { /* Keep guest access available. */ }
  return <SignUpForm agreement={agreement} />;
}
export default function Page() {
  return (
    <EntryScreen contentId="signup-content">
      <AuthFrame>
        <Suspense fallback={<p>Loading account creation…</p>}><Signup /></Suspense>
      </AuthFrame>
    </EntryScreen>
  );
}
