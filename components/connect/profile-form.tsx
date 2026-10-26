"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { requireSupabaseConfig } from "@/lib/supabase/config";
import styles from "./profile-form.module.css";

type ProfileFormProps = {
  expectedUserId: string;
  agreement: {
    id: string;
    version: string;
    title: string;
    body: string;
  };
  initialProfile?: {
    age: number;
    grade_level: number;
    zip_code: string;
  } | null;
};

function getProfileErrorMessage(error: unknown) {
  const details =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; message?: unknown })
      : {};
  const code = typeof details.code === "string" ? details.code : "";
  const message = typeof details.message === "string" ? details.message : "";

  if (/guardian approval/i.test(message)) {
    return "Verified guardian approval is required before we can save a profile for someone under 13. You can continue as a guest while approval is arranged.";
  }
  if (/current published sensitive-data agreement/i.test(message)) {
    return "The agreement has changed. Refresh this page, read the latest version, and accept it before saving your profile.";
  }
  if (code === "42501" || code === "PGRST301" || code === "PGRST302") {
    return "We couldn’t save your profile with your current account access. Try signing in again, or continue as a guest.";
  }
  if (
    code === "PGRST202" ||
    code === "PGRST205" ||
    code === "42883" ||
    code === "42P01" ||
    /temporarily unavailable|schema cache|could not find the function/i.test(message)
  ) {
    return "Profile setup is temporarily unavailable. You can continue as a guest and try again later.";
  }

  return "We couldn’t save your profile. Check your details and connection, then try again.";
}

export function ProfileForm({
  agreement,
  expectedUserId,
  initialProfile,
}: ProfileFormProps) {
  const router = useRouter();
  const [age, setAge] = useState(initialProfile?.age.toString() ?? "");
  const [grade, setGrade] = useState(initialProfile?.grade_level.toString() ?? "");
  const [zipCode, setZipCode] = useState(initialProfile?.zip_code ?? "");
  const agreementKey = `${agreement.id}:${agreement.version}`;
  const [acceptedAgreementKey, setAcceptedAgreementKey] = useState<string | null>(null);
  const acceptedTerms = acceptedAgreementKey === agreementKey;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [needsReload, setNeedsReload] = useState(false);
  const inFlight = useRef(false);
  const errorId = error ? "profile-error" : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setError(null);
    setNeedsSignIn(false);
    setNeedsReload(false);

    const parsedAge = Number(age);
    const parsedGrade = Number(grade);
    if (!/^\d{1,3}$/.test(age) || parsedAge < 1 || parsedAge > 120) {
      setError("Enter your age as a whole number between 1 and 120.");
      return;
    }
    if (!Number.isInteger(parsedGrade) || parsedGrade < 1 || parsedGrade > 12) {
      setError("Choose your current grade, from 1 through 12.");
      return;
    }
    if (!/^[0-9]{5}$/.test(zipCode)) {
      setError("Enter a five-digit ZIP code.");
      return;
    }
    if (!acceptedTerms) {
      setError("Read and accept the sensitive-data agreement before saving your profile.");
      return;
    }

    inFlight.current = true;
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (sessionError || !accessToken) {
        setError("Your session has expired. Sign in again to save your profile.");
        setNeedsSignIn(true);
        return;
      }
      // Validate the exact token that will authorize this one write. A later
      // account change in another tab must not switch the RPC's student owner.
      const { data: identity, error: identityError } = await supabase.auth.getUser(accessToken);
      if (identityError || !identity.user?.id) {
        setError("Your session has expired. Sign in again to save your profile.");
        setNeedsSignIn(true);
        return;
      }
      if (identity.user.id !== expectedUserId) {
        // A different account may have signed in from another tab. Discard the
        // previous student's draft before any profile write can happen.
        setAge("");
        setGrade("");
        setZipCode("");
        setAcceptedAgreementKey(null);
        setNeedsReload(true);
        setError(
          "Your signed-in account has changed. Reload this page before entering your student details.",
        );
        return;
      }

      const config = requireSupabaseConfig();
      const profileClient = createSupabaseClient(config.url, config.key, {
        accessToken: async () => accessToken,
      });
      const { data, error: saveError } = await profileClient.rpc("complete_onboarding", {
        p_age: parsedAge,
        p_grade_level: parsedGrade,
        p_zip_code: zipCode,
        p_document_id: agreement.id,
        p_accept_sensitive_terms: true,
      });
      if (saveError) {
        setError(getProfileErrorMessage(saveError));
        return;
      }

      // A successful transport response alone does not confirm a saved profile.
      const profile = Array.isArray(data) && data.length === 1 ? data[0] : data;
      if (
        !profile ||
        typeof profile !== "object" ||
        Array.isArray(profile) ||
        typeof profile.user_id !== "string" ||
        !profile.user_id ||
        profile.user_id !== identity.user.id
      ) {
        setError("We couldn’t confirm that your profile was saved. Please try again.");
        return;
      }

      router.push("/home");
      router.refresh();
    } catch (saveError: unknown) {
      setError(getProfileErrorMessage(saveError));
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.form}>
      <h1 className={styles.heading}>Set up your smart profile</h1>
      <p className={styles.introduction}>
        Share your age, grade, and ZIP code to help find programs that fit you.
        Your profile is private. We use your ZIP code, not your precise location.
      </p>

      <form onSubmit={handleSubmit} method="post" aria-busy={isLoading}>
        <fieldset className={styles.fields} disabled={isLoading || needsReload}>
          <legend className={styles.visuallyHidden}>Your eligibility details</legend>
          <div className={styles.twoColumns}>
            <div className={styles.field}>
              <label htmlFor="profile-age">Age</label>
              <input
                id="profile-age"
                name="age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                step={1}
                required
                value={age}
                onChange={(event) => setAge(event.target.value)}
                aria-describedby={errorId}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="profile-grade">Grade</label>
              <select
                id="profile-grade"
                name="grade_level"
                required
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                aria-describedby={errorId}
              >
                <option value="">Choose your grade</option>
                {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => (
                  <option key={value} value={value}>
                    Grade {value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="profile-zip">ZIP code</label>
            <input
              id="profile-zip"
              name="zip_code"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              pattern="[0-9]{5}"
              maxLength={5}
              required
              value={zipCode}
              onChange={(event) => setZipCode(event.target.value)}
              aria-describedby={["profile-zip-help", errorId].filter(Boolean).join(" ")}
            />
            <p id="profile-zip-help" className={styles.fieldHint}>
              Enter all five digits. No street address needed.
            </p>
          </div>

          <p className={styles.guardianNote}>
            Under 13? Verified guardian approval is needed before your profile can
            be saved. You can still explore as a guest.
          </p>

          <section className={styles.agreement} aria-labelledby="agreement-heading">
            <div className={styles.agreementHeader}>
              <h2 id="agreement-heading">{agreement.title}</h2>
              <p>Version {agreement.version}</p>
            </div>
            <div
              className={styles.agreementBody}
              tabIndex={0}
              role="region"
              aria-label="Sensitive-data agreement text"
            >
              {agreement.body}
            </div>
          </section>

          <label className={styles.acceptance} htmlFor="profile-terms">
            <input
              id="profile-terms"
              name="accept_sensitive_terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) =>
                setAcceptedAgreementKey(event.target.checked ? agreementKey : null)
              }
              required
              aria-describedby={errorId}
            />
            <span>
              I have read and accept this sensitive-data agreement, version{" "}
              {agreement.version}.
            </span>
          </label>
        </fieldset>

        {error && (
          <div id="profile-error" className={styles.error} role="alert">
            <p>{error}</p>
            {needsSignIn && <Link href="/auth/login">Sign in again</Link>}
            {needsReload && <a href="/auth/onboarding">Reload profile setup</a>}
          </div>
        )}

        <button
          className={styles.submit}
          type="submit"
          disabled={isLoading || needsReload}
        >
          {isLoading ? "Saving your profile…" : "Save profile and continue"}
        </button>
        <noscript>
          <p className={styles.error}>
            Turn on JavaScript to save your profile, or continue as a guest below.
          </p>
        </noscript>
      </form>

      <p className={styles.guest}>
        <Link href="/home">Continue as guest</Link>
      </p>
    </div>
  );
}
