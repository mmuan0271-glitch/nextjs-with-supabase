import type { Metadata } from "next";
import Link from "next/link";
import { redirect, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { AuthFrame, EntryScreen } from "@/components/connect/entry-layout";
import { ProfileForm } from "@/components/connect/profile-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Set up your profile · ConnectPHL",
};

function ProfileUnavailable() {
  return (
    <div className="auth-form">
      <h1 className="auth-heading">Profile setup is unavailable</h1>
      <p className="auth-intro">
        We can’t finish setting up your student profile right now. You can still
        explore ConnectPHL while you wait.
      </p>
      <a href="/auth/onboarding" className="auth-primary">
        Try again
      </a>
      <p className="auth-guest">
        <Link href="/home" className="auth-guest-link">
          Continue as guest
        </Link>
      </p>
    </div>
  );
}

async function OnboardingContent() {
  let supabase;
  try {
    supabase = await createClient();
  } catch (error) {
    unstable_rethrow(error);
    return <ProfileUnavailable />;
  }

  let authentication;
  try {
    authentication = await supabase.auth.getUser();
  } catch (error) {
    unstable_rethrow(error);
    return <ProfileUnavailable />;
  }

  if (
    authentication.error &&
    (authentication.error.status === 0 ||
      (authentication.error.status ?? 0) >= 500)
  ) {
    return <ProfileUnavailable />;
  }

  // Keep navigation outside the error handlers. Only a validated Auth user may
  // reach private profile reads; a client-supplied user identifier is never used.
  if (authentication.error || !authentication.data.user) {
    redirect("/auth/login");
  }
  const user = authentication.data.user;

  try {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("user_id,age,grade_level,zip_code")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError) return <ProfileUnavailable />;

    if (profile) {
      if (profile.user_id !== user.id) return <ProfileUnavailable />;
      // This screen creates a profile. Do not resubmit complete_onboarding for
      // an existing profile: its defaults would clear optional matching data.
      return (
        <div className="auth-form">
          <h1 className="auth-heading">Your profile is saved</h1>
          <p className="auth-intro">
            Your student details are linked to your ConnectPHL account.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <dt className="font-semibold">Age</dt>
            <dd>{profile.age}</dd>
            <dt className="font-semibold">Grade</dt>
            <dd>{profile.grade_level}</dd>
            <dt className="font-semibold">ZIP code</dt>
            <dd>{profile.zip_code}</dd>
          </dl>
          <Link href="/home" className="auth-primary">
            Choose a category
          </Link>
        </div>
      );
    }

    const { data: agreement, error: agreementError } = await supabase
      .from("consent_documents")
      .select("id,version,title,body")
      .eq("current_for_onboarding", true)
      .lte("published_at", new Date().toISOString())
      .maybeSingle();

    if (
      agreementError ||
      !agreement ||
      !agreement.id ||
      !agreement.version ||
      !agreement.title ||
      !agreement.body
    ) {
      return <ProfileUnavailable />;
    }

    return <ProfileForm agreement={agreement} expectedUserId={user.id} />;
  } catch (error) {
    unstable_rethrow(error);
    return <ProfileUnavailable />;
  }
}

export default function OnboardingPage() {
  return (
    <EntryScreen contentId="onboarding-content">
      <AuthFrame showBackLink={false}>
        <Suspense
          fallback={
            <div className="auth-form" role="status">
              <h1 className="auth-heading">Set up your profile</h1>
              <p className="auth-intro">Loading your account…</p>
            </div>
          }
        >
          <OnboardingContent />
        </Suspense>
      </AuthFrame>
    </EntryScreen>
  );
}
