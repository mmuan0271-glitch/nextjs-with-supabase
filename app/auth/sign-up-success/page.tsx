import { MainAppDemoSignupSuccess } from "@/components/connect/main-app-demo";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import Link from "next/link";

export default function Page() {
  if (!IS_MAIN_APP_TERMS_DEMO) return <EntryScreen contentId="signup-complete"><AuthFrame>
    <h1 className="auth-heading">Check your email</h1><p className="auth-intro">Confirm your ConnectPHL account</p>
    <p>If this email address is eligible for a new account, you’ll receive a confirmation link. Open it in the same browser, then complete your private Smart Profile.</p>
    <p className="auth-switch"><Link className="auth-link" href="/auth/login">Sign in</Link></p><p className="auth-guest"><Link className="auth-guest-link" href="/home">Continue as guest</Link></p>
  </AuthFrame></EntryScreen>;
  return <MainAppDemoSignupSuccess />;
}
