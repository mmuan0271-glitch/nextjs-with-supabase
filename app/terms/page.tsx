import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { BrandLogo } from "@/components/connect/entry-layout";
import { DEMO_AGREEMENT_SECTIONS, DEMO_AGREEMENT_VERSION } from "@/lib/demo-agreement";
import styles from "@/components/connect/combined-demo.module.css";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedTerms } from "@/components/connect/connected-mvp";
import { accountHref } from "@/lib/auth/journey";
import { publicDiscoveryRobots } from "@/lib/site-metadata";

export const metadata: Metadata = { title: `Terms & Privacy · ConnectPHL${IS_MAIN_APP_TERMS_DEMO ? " preview" : ""}`, robots: publicDiscoveryRobots };

type Query = Promise<{ [key: string]: string | string[] | undefined }>;
async function TermsContent({ searchParams }: { searchParams: Query }) {
  if (!IS_MAIN_APP_TERMS_DEMO) return <ConnectedTerms />;
  const query = await searchParams;
  const routes: Record<string, { href: string; label: string }> = {
    signup: { href: accountHref("sign-up", typeof query.next === "string" ? query.next : undefined), label: "Back to Create Account" },
    profile: { href: "/profile", label: "Back to Smart Profile" },
    planner: { href: "/planner", label: "Back to my week" },
    programs: { href: "/programs", label: "Back to programs" },
    groups: { href: "/study-groups", label: "Back to study groups" },
    moderation: { href: "/moderation", label: "Back to moderator preview" },
  };
  const back = typeof query.from === "string" && Object.hasOwn(routes,query.from) ? routes[query.from] : { href: "/home", label: "Back to home" };
  return (
    <div className={styles.termsPage}>
      <a href="#terms-content" className={styles.skip}>Skip to agreement</a>
      <div className={styles.termsFrame}>
        <header className={styles.header}>
          <Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
          <Link href={back.href} className={styles.back}><ArrowLeft size={16} aria-hidden="true" />{back.label}</Link>
        </header>
        <main id="terms-content" tabIndex={-1}>
          <p className={styles.eyebrow}>Draft for your team’s review · {DEMO_AGREEMENT_VERSION}</p>
          <h1>Terms &amp; privacy</h1>
          <p className={styles.intro}>Here’s how ConnectPHL would use and protect the details in your Smart Profile. Reading this page does not accept the agreement.</p>
          <div className={styles.draftNote}><FileText size={20} aria-hidden="true" /><p>This preview uses demonstration wording. Your team must review the final wording, support contact, and retention/deletion rules before publishing a live agreement.</p></div>
          <article className={styles.document} aria-label="Sample sensitive-data agreement">
            <h2>Sensitive-data agreement</h2>
            {DEMO_AGREEMENT_SECTIONS.map(section => <section key={section.title}
              id={section.title === "Your free-time calendar" ? "calendar-privacy" : undefined}>
              <h3>{section.title}</h3><p>{section.body}</p>
            </section>)}
          </article>
          <div className={styles.termsActions}>
            <Link href={back.href} className={styles.primary}>{back.label}</Link>
            <Link href="/planner" className={styles.back}>Use the calendar as a guest</Link>
          </div>
        </main>
        <footer className={styles.footer}><Link href="/home">Back to home</Link><Link href="/planner">Plan your free time</Link><span>Built by Tech Nova</span></footer>
      </div>
    </div>
  );
}

export default function TermsPage({ searchParams }: { searchParams: Query }) { return <Suspense fallback={<p className="p-6" role="status">Loading the agreement…</p>}><TermsContent searchParams={searchParams} /></Suspense>; }
