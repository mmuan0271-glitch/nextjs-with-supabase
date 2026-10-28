"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, FlaskConical } from "lucide-react";
import { AccountAudiencePicker, type AccountAudience } from "./account-audience-picker";
import { AuthFrame, EntryScreen } from "./entry-layout";
import { HomeScreen } from "./home-screen";
import { DemoAccessCode } from "./demo-access-code";
import styles from "./account-preview.module.css";

const previewPath = "/preview/student-teacher";
type Screen = "sign-in" | "sign-up" | "access-code" | "teacher-approval" | "recovery" | "confirmation" | "home";
type Visitor = AccountAudience | "guest";

// Deliberately separate from the real Auth forms: this screen never constructs
// a Supabase client, submits credentials, sets a session, or writes role data.
export function AccountPreview() {
  const [audience, setAudience] = useState<AccountAudience>("student");
  const [screen, setScreen] = useState<Screen>("sign-in");
  const [visitor, setVisitor] = useState<Visitor>("student");
  const [showPassword, setShowPassword] = useState(false);
  const [codePurpose, setCodePurpose] = useState<"sign-in" | "sign-up">("sign-in");
  const panel = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  const title = audience === "student" ? "Student" : "Teacher";
  const sampleEmail = `${audience}@example.com`;

  useEffect(() => {
    if (shouldFocus.current) {
      panel.current?.querySelector<HTMLHeadingElement>("h1")?.focus();
      shouldFocus.current = false;
    }
  }, [screen]);

  function navigate(next: Screen) {
    shouldFocus.current = true;
    setShowPassword(false);
    setScreen(next);
  }

  function explore(as: Visitor) {
    setVisitor(as);
    navigate("home");
  }

  const banner = (
    <aside className={styles.banner} aria-label="Demo information">
      <div className={styles.bannerCopy}>
        <FlaskConical size={18} aria-hidden="true" />
        <span><strong>Interactive preview</strong> · Sample accounts only. Nothing is saved.</span>
      </div>
      {screen !== "sign-in" && (
        <button type="button" onClick={() => navigate("sign-in")}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to sign in
        </button>
      )}
    </aside>
  );

  if (screen === "home") {
    return (
      <div ref={panel} className={styles.preview}>
        {banner}
        <HomeScreen
          homeHref={previewPath}
          entryHref={previewPath}
          accountControls={
            <div className={styles.visitor}>
              <span>Exploring as {visitor === "guest" ? "a guest" : `a ${visitor}`} <span className={styles.badge}>{visitor === "teacher" ? "Approved example" : "Preview"}</span></span>
              <button type="button" onClick={() => navigate("sign-in")}>
                Try another option <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div ref={panel} className={styles.preview}>
      {banner}
      <EntryScreen contentId="preview-content">
        <AuthFrame showBackLink={false} welcomeHref={previewPath}>
          {screen === "access-code" ? (
            <DemoAccessCode
              key={`${audience}-${codePurpose}`}
              audience={audience}
              email={sampleEmail}
              purpose={codePurpose}
              onVerified={() => audience === "teacher" ? navigate("teacher-approval") : explore("student")}
              onBack={() => navigate("sign-in")}
            />
          ) : screen === "teacher-approval" ? (
            <div className="auth-form">
              <p className={styles.eyebrow}>Teacher account</p>
              <h1 className="auth-heading" tabIndex={-1}>Approval pending</h1>
              <p className="auth-intro">
                Your email step is complete. A school or administrator needs to
                approve your account before you can access the teacher page.
              </p>
              <ol className={styles.approvalSteps} aria-label="Teacher approval progress">
                <li><span aria-hidden="true">✓</span> Email confirmed <span className={styles.badge}>Demo</span></li>
                <li><span aria-hidden="true">2</span> School or administrator approval pending</li>
              </ol>
              <p className={styles.sampleNote}>No approval request was sent. This is a sample of the waiting screen.</p>
              <button className={`auth-primary ${styles.submit}`} type="button" onClick={() => explore("guest")}>Explore as guest</button>
              <div className={styles.approvedExample}>
                <strong>Try the approved example</strong>
                <p>See how the page looks after a school approves a teacher. This only switches the demo view.</p>
                <button type="button" onClick={() => explore("teacher")}>Preview approved teacher <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </div>
          ) : screen === "confirmation" ? (
            <div className="auth-form">
              <p className={styles.eyebrow}>Email step preview</p>
              <h1 className="auth-heading" tabIndex={-1}>Check your email</h1>
              <p className="auth-intro">
                This is where you would receive a link to reset your password.
                {" "}No email was sent in this preview.
              </p>
              <button className="auth-primary" type="button" onClick={() => navigate("sign-in")}>
                Return to sign in
              </button>
              <button className={styles.textButton} type="button" onClick={() => explore("guest")}>
                Continue as guest
              </button>
            </div>
          ) : (
            <div className="auth-form">
              <nav className={styles.modeSwitch} aria-label="Preview account options">
                <button type="button" aria-pressed={screen === "sign-in" || screen === "recovery"} onClick={() => navigate("sign-in")}>Sign in</button>
                <button type="button" aria-pressed={screen === "sign-up"} onClick={() => navigate("sign-up")}>Create account</button>
              </nav>

              <h1 className="auth-heading" tabIndex={-1}>
                {screen === "recovery" ? "Reset password" : screen === "sign-up" ? `Join as a ${audience}` : `${title} sign in`}
              </h1>
              <p className="auth-intro">
                {screen === "recovery"
                  ? "Get back to exploring your next step."
                  : audience === "student"
                    ? "Your city. Your interests. Your next opportunity."
                    : "Help your students find their next opportunity."}
              </p>

              {screen !== "recovery" && (
                <AccountAudiencePicker value={audience} onChange={(next) => { setAudience(next); setShowPassword(false); }} />
              )}

              <form
                method="post"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (screen === "recovery") {
                    navigate("confirmation");
                  } else {
                    setCodePurpose(screen);
                    navigate("access-code");
                  }
                }}
              >
                <p id="sample-account-note" className={styles.sampleNote}>
                  We’ve filled in a sample account for you. No real details needed.
                </p>
                <div className={styles.fields}>
                  <div className="auth-field">
                    <label className="auth-label" htmlFor="preview-email">Email</label>
                    <input id="preview-email" className="auth-input" type="email" autoComplete="off" readOnly value={sampleEmail} aria-describedby="sample-account-note" />
                  </div>
                  {screen !== "recovery" && (
                    <div className="auth-field">
                      <div className={styles.passwordLabel}>
                        <label className="auth-label" htmlFor="preview-password">Password</label>
                        {screen === "sign-in" && <button type="button" onClick={() => navigate("recovery")}>Forgot password?</button>}
                      </div>
                      <div className={styles.passwordWrap}>
                        <input id="preview-password" className="auth-input" type={showPassword ? "text" : "password"} readOnly autoComplete="off" value="demo-only" aria-describedby="sample-account-note" />
                        <button type="button" aria-label={showPassword ? "Hide sample password" : "Show sample password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
                      </div>
                    </div>
                  )}
                </div>
                <button className={`auth-primary ${styles.submit}`} type="submit">
                  {screen === "sign-in" ? `Sign in as ${audience}` : screen === "sign-up" ? `Create ${audience} account` : "Preview reset email"}
                  <ArrowRight size={20} aria-hidden="true" />
                </button>
                <p className={styles.divider}><span>or explore first</span></p>
                <button className={styles.guest} type="button" onClick={() => explore("guest")}>Continue as guest</button>
                <p className={styles.freeNote}>Discover Philadelphia. Free to explore.</p>
              </form>
            </div>
          )}
          <noscript><p className="auth-demo-note">Enable JavaScript to try this interactive preview. The sample forms do not sign you in.</p></noscript>
        </AuthFrame>
      </EntryScreen>
    </div>
  );
}
