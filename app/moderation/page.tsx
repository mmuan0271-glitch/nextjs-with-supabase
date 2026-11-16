import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getDemoProfile } from "@/lib/demo-profile";
import { loadDemoWorkspace } from "@/lib/demo-groups";
import { ModerationDashboard } from "@/components/connect/moderation-dashboard";
import styles from "@/components/connect/moderation-dashboard.module.css";
import { profileHref } from "@/lib/journey";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedModeration } from "@/components/connect/connected-mvp";

export const metadata: Metadata = { title: `Moderator${IS_MAIN_APP_TERMS_DEMO ? " preview" : ""} · ConnectPHL` };

async function ModeratorContent() {
  if (!IS_MAIN_APP_TERMS_DEMO) return <ConnectedModeration />;
  const actor = await getDemoProfile();
  if (actor?.role !== "moderator") return (
    <div className={styles.page}><main className={styles.frame}>
      <p className={styles.eyebrow}>ConnectPHL demo</p>
      <h1>Moderator access required.</h1>
      <p className={styles.intro}>This page is available only to the sample moderator profile. Student and guest profiles cannot read the moderation queue.</p>
      <p className={styles.note}>For this isolated preview, you can choose the clearly labeled moderator sample to try reviewing fictional reports. This does not approve a real teacher or grant real moderation access.</p>
      <nav className={styles.footer} aria-label="Continue exploring"><Link href={profileHref("/moderation",true)}>Choose a sample profile</Link><Link href="/study-groups">Back to study groups</Link><Link href="/home">Home</Link></nav>
    </main></div>
  );
  const workspace = await loadDemoWorkspace();
  return <ModerationDashboard groups={workspace.groups} reports={workspace.reports} />;
}

export default function ModerationPage() {
  return <Suspense fallback={<p className="p-6">Loading moderator preview…</p>}><ModeratorContent /></Suspense>;
}
