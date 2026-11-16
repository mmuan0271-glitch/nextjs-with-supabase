"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { DemoGroup, DemoReport } from "@/lib/demo-groups";
import { BrandLogo } from "./entry-layout";
import styles from "./moderation-dashboard.module.css";
import { previewRequest } from "@/lib/preview-request";

type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

const reasons: Record<string, string> = {
  inappropriate_content: "Inappropriate content",
  harassment: "Harassment",
  safety: "Safety concern",
  incorrect_information: "Incorrect information",
  other: "Other concern",
};

export function ModerationDashboard({ groups, reports }: { groups: DemoGroup[]; reports: DemoReport[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [groupFilter, setGroupFilter] = useState("all");
  const [reportFilter, setReportFilter] = useState("active");
  const visibleGroups = groups.filter(group => groupFilter === "all" || group.moderationStatus === groupFilter);
  const visibleReports = reports.filter(report => reportFilter === "all"
    || (reportFilter === "active" ? ["open", "reviewing"].includes(report.status) : report.status === reportFilter));

  async function update(path: string, input: Record<string, string>, message: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      const { response, result: data } = await previewRequest(path, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "same-origin", body: JSON.stringify(input),
      });
      if (!response.ok || !data.ok) throw new Error(data.error || "The update could not be saved. Please try again.");
      setNotice(message);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The update could not be saved. Please try again.");
    } finally { setBusy(false); }
  }

  function moderateReport(reportId: string, status: ReportStatus) {
    void update("/api/demo/reports", { action: "moderate", reportId, status }, `Report marked ${status}.`);
  }

  return (
    <div className={styles.page}>
      <a href="#moderation-content" className={styles.skip}>Skip to moderation</a>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
          <Link href="/study-groups" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />Study groups</Link>
        </header>
        <main id="moderation-content" tabIndex={-1} aria-busy={busy}>
          <p className={styles.eyebrow}><ShieldCheck size={16} aria-hidden="true" />Sample moderator workspace</p>
          <h1>Keep the community safe.</h1>
          <p className={styles.intro}>Review study groups, respond to reports, and remove inappropriate group participation.</p>
          <aside className={styles.note}>This is a fictional moderator preview for this browser. It does not grant school approval, affect real students, or create a shared production moderation queue.</aside>
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          <section className={styles.section} aria-labelledby="reports-heading">
            <div className={styles.sectionHeader}>
              <div><p className={styles.eyebrow}>Safety queue</p><h2 id="reports-heading">Student reports</h2></div>
              <label className={styles.filter}>Show reports
                <select value={reportFilter} onChange={event => setReportFilter(event.target.value)}>
                  <option value="active">Open &amp; reviewing</option><option value="all">All reports</option>
                  <option value="open">Open</option><option value="reviewing">Reviewing</option>
                  <option value="resolved">Resolved</option><option value="dismissed">Dismissed</option>
                </select>
              </label>
            </div>
            {visibleReports.length === 0 ? <p className={styles.empty}>No reports match this view.</p> :
              <div className={styles.cards}>{visibleReports.map(report => {
                const group = groups.find(item => item.id === (report.groupId || (report.targetType === "group" ? report.targetId : "")));
                return <article key={report.id} className={styles.card} data-report-id={report.id}>
                  <div className={styles.cardHeader}><h3>{reasons[report.reason] || report.reason}</h3><span className={styles.badge}>{report.status}</span></div>
                  <p className={styles.meta}>{report.targetType === "program" ? "Program report" : report.targetType === "member" ? "Group member report" : "Study group report"}{group ? ` · ${group.title}` : ""}</p>
                  <p className={styles.details}>{report.details || "No additional details supplied."}</p>
                  <div className={styles.actions}>
                    {report.status !== "reviewing" && <button type="button" disabled={busy} onClick={() => moderateReport(report.id, "reviewing")}>Mark reviewing</button>}
                    {report.status !== "resolved" && <button type="button" disabled={busy} className={styles.primary} onClick={() => moderateReport(report.id, "resolved")}>Resolve report</button>}
                    {report.status !== "dismissed" && <button type="button" disabled={busy} onClick={() => moderateReport(report.id, "dismissed")}>Dismiss report</button>}
                  </div>
                </article>;
              })}</div>}
          </section>

          <section className={styles.section} aria-labelledby="groups-heading">
            <div className={styles.sectionHeader}>
              <div><p className={styles.eyebrow}>Community review</p><h2 id="groups-heading">Study groups</h2></div>
              <label className={styles.filter}>Show groups
                <select value={groupFilter} onChange={event => setGroupFilter(event.target.value)}>
                  <option value="all">All groups</option><option value="pending">Pending review</option>
                  <option value="approved">Approved</option><option value="hidden">Hidden</option>
                </select>
              </label>
            </div>
            {visibleGroups.length === 0 ? <p className={styles.empty}>No study groups match this view.</p> :
              <div className={styles.cards}>{visibleGroups.map(group => <article key={group.id} className={styles.card} data-group-id={group.id}>
                <div className={styles.cardHeader}><h3>{group.title}</h3><span className={styles.badge}>{group.moderationStatus}</span></div>
                <p className={styles.meta}>{group.subject} · Grades {group.gradeMin}–{group.gradeMax} · {group.status}</p>
                <div className={styles.actions}>
                  {group.moderationStatus !== "approved" && <button type="button" disabled={busy} className={styles.primary} onClick={() => void update("/api/demo/groups", {action: "moderate", groupId: group.id, moderationStatus: "approved"}, "Study group approved.")}>Approve group</button>}
                  {group.moderationStatus !== "hidden" && <button type="button" disabled={busy} onClick={() => void update("/api/demo/groups", {action: "moderate", groupId: group.id, moderationStatus: "hidden"}, "Study group hidden from discovery.")}>Hide group</button>}
                  {group.moderationStatus !== "pending" && <button type="button" disabled={busy} onClick={() => void update("/api/demo/groups", {action: "moderate", groupId: group.id, moderationStatus: "pending"}, "Study group returned to review.")}>Return to review</button>}
                </div>
                <h4 className={styles.membersHeading}>Group participation</h4>
                <ul className={styles.members}>{group.members.filter(member => member.status === "active").map(member => <li key={member.userId}>
                  <span>{member.label}{member.role === "owner" ? " · owner" : ""}</span>
                  {member.role !== "owner" && <button type="button" disabled={busy} aria-label={`Remove ${member.label} from ${group.title}`}
                    onClick={() => void update("/api/demo/groups", {action: "remove", groupId: group.id, memberUserId: member.userId}, "Sample member removed from the group.")}>Remove member</button>}
                </li>)}</ul>
                <p className={styles.help}>Hide a group to address an issue involving its owner.</p>
              </article>)}</div>}
          </section>
        </main>
        <footer className={styles.footer}><Link href="/study-groups">Study groups</Link><Link href="/profile">Change sample profile</Link><Link href="/terms?from=moderation">Terms &amp; Privacy</Link><span>Tech Nova · ConnectPHL</span></footer>
      </div>
    </div>
  );
}
