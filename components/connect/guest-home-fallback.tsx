import Link from "next/link";
import { Activity, BriefcaseBusiness, ChevronRight, GraduationCap, Search } from "lucide-react";
import styles from "./lobby-screen.module.css";

// Keep a public entry and native navigation available before client scripts run.
// No profile, authenticated catalog, or private data is embedded in this shell.
export function GuestHomeFallback() {
  return <div className={styles.page}>
    <header className={styles.header}><div className={styles.headerInner}>
      <Link href="/home" className={styles.brand}><span className={styles.brandMark} aria-hidden="true" /><span>Connect<span>PHL</span></span></Link>
      <nav className={styles.nav} aria-label="Guest navigation"><Link href="/home" aria-current="page">Home</Link><Link href="/programs?category=all">Explore</Link><Link href="/auth/login">Sign in</Link></nav>
    </div></header>
    <main className={styles.main}><section className={styles.hero}>
      <p className={styles.date}>Your next step starts here</p><h1>Welcome to <span>ConnectPHL!</span></h1><p className={styles.introduction}>Find your next opportunity in Philadelphia.</p>
      <form action="/programs" method="get" role="search" className={styles.searchForm}><input name="category" type="hidden" value="all" /><div className={styles.searchBox}><Search size={23} aria-hidden="true" /><label className="sr-only" htmlFor="guest-search">Search programs and opportunities</label><input id="guest-search" type="search" name="q" maxLength={100} placeholder="Search programs and opportunities…" /><button type="submit">Search</button></div></form>
      <p className={styles.guest}>Free to explore. No account needed. <Link href="/auth/sign-up">Create an account</Link> to save your Smart Profile and join study groups.</p>
    </section><section className={styles.section}><p className={styles.eyebrow}>Find your path</p><h2>Explore categories</h2><div className={styles.categoryGrid}>
      {[{id:"education",label:"Education",icon:GraduationCap,summary:"Tutoring, academic support & educational programs"},{id:"opportunities",label:"Opportunities",icon:BriefcaseBusiness,summary:"Internships, scholarships, mentorships & career programs"},{id:"activities",label:"Activities",icon:Activity,summary:"Sports, clubs, arts & after-school programs"}].map(category => { const Icon=category.icon; return <Link key={category.id} href={`/programs?category=${category.id}`} className={styles.categoryCard} aria-label={`Browse ${category.label}`}><span className={`${styles.categoryIcon} ${styles[category.id]}`}><Icon aria-hidden="true" /></span><span><strong>{category.label}</strong><span>{category.summary}</span></span><ChevronRight aria-hidden="true" /></Link>; })}
    </div></section><footer className={styles.footer}><span>Tech Nova · ConnectPHL</span><Link href="/terms">Terms &amp; Privacy</Link></footer></main>
  </div>;
}
