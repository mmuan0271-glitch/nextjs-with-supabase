import Link from "next/link";
import { Activity, ArrowRight, BriefcaseBusiness, ChevronRight, GraduationCap, MapPin, Search } from "lucide-react";
import { LearningIllustration } from "./entry-layout";
import styles from "./lobby-screen.module.css";

// Keep a public entry and native navigation available before client scripts run.
// No profile, authenticated catalog, or private data is embedded in this shell.
export function GuestHomeFallback() {
  return <div className={styles.page}>
    <a href="#guest-home" className={styles.skip}>Skip to content</a>
    <header className={styles.header}><div className={styles.headerInner}>
      <Link href="/home" className={styles.brand}><span className={styles.brandMark} aria-hidden="true" /><span>Connect<span>PHL</span></span></Link>
      <div className={styles.headerActions}><Link href="/auth/login" className={styles.signIn}>Sign in</Link></div>
    </div></header>
    <main id="guest-home" tabIndex={-1} className={styles.main}><section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.date}><MapPin size={15} aria-hidden="true" />Philadelphia</p>
        <h1>Welcome to <span>ConnectPHL!</span></h1>
        <p className={styles.introduction}>Find tutoring, internships, and activities for Philadelphia students.</p>
        <form action="/programs" method="get" role="search" className={styles.searchForm}><input name="category" type="hidden" value="all" /><div className={styles.searchBox}><Search size={22} aria-hidden="true" /><label className="sr-only" htmlFor="guest-search">Search programs and opportunities</label><input id="guest-search" type="search" name="q" maxLength={100} placeholder="Tutoring, scholarships, music…" /><button type="submit">Search</button></div></form>
        <p className={styles.guest}>Free to browse. No account needed.</p>
        <Link href="/tutorial" className={styles.tourLink}>Take the app tour <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.heroArt} aria-hidden="true"><LearningIllustration sizes="(max-width: 760px) 1px, (max-width: 1320px) 35vw, 420px" /></div>
    </section><section className={styles.section}><h2>Explore categories</h2><div className={styles.categoryGrid}>
      {[{id:"education",label:"Education",icon:GraduationCap,summary:"Tutoring, academic support & educational programs"},{id:"opportunities",label:"Opportunities",icon:BriefcaseBusiness,summary:"Internships, scholarships, mentorships & career programs"},{id:"activities",label:"Activities",icon:Activity,summary:"Sports, clubs, arts & after-school programs"}].map(category => { const Icon=category.icon; return <Link key={category.id} href={`/programs?category=${category.id}`} className={styles.categoryCard} aria-label={`Browse ${category.label}`}><span className={`${styles.categoryIcon} ${styles[category.id]}`}><Icon aria-hidden="true" /></span><span><strong>{category.label}</strong><span>{category.summary}</span></span><ChevronRight aria-hidden="true" /></Link>; })}
    </div></section><footer className={styles.footer}><span>Built by Tech Nova</span><Link href="/terms">Terms &amp; Privacy</Link></footer></main>
  </div>;
}
