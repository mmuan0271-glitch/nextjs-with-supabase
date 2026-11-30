import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import Link from "next/link";

export default function Page() {
  return (
    <EntryScreen contentId="auth-error-content">
      <AuthFrame>
        <h1 className="auth-heading">We couldn’t open this sign-in link</h1>
        <p className="auth-intro">
          The link may have expired or been opened in a different browser. Sign in if you’ve already confirmed your account, or request a new link below.
        </p>
        <ul className="mt-5 space-y-3 text-sm leading-relaxed">
          {!IS_MAIN_APP_TERMS_DEMO && <li><Link href="/auth/sign-up-success" className="auth-link">Resend a confirmation email</Link></li>}
          <li><Link href="/auth/forgot-password" className="auth-link">Request a password reset</Link></li>
          <li><Link href="/home" className="auth-link">Continue as guest</Link></li>
        </ul>
      </AuthFrame>
    </EntryScreen>
  );
}
