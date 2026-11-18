import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, CircleAlert, MapPin } from "lucide-react";
import { BrandLogo } from "./entry-layout";
import { PROGRAM_CATEGORIES, type VisibleProgram, type EligibilityProfile } from "@/lib/program-catalog";
import { ProgramTabs } from "./program-tabs";
import { StudyReportForm } from "./study-report-form";
import { profileHref } from "@/lib/journey";
import { RememberCategory } from "./journey-navigation";
import styles from "./program-browser.module.css";
import {ProgramOptions} from "./program-options";
import { programSearchHref, type BrowseCategory, type ProgramSearch } from "@/lib/program-search";

export function ProgramFrame({children, title = "Find your next step."}: {children: React.ReactNode; title?: string}) {
  return <div className={styles.page}>
    <a href="#program-content" className={styles.skip}>Skip to programs</a>
    <div className={styles.frame}>
      <header className={styles.header}>
        <Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
        <Link href="/home" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />Back to home</Link>
      </header>
      <main id="program-content" tabIndex={-1}>
        <p className={styles.eyebrow}>Explore ConnectPHL</p><h1>{title}</h1>
        <p className={styles.intro}>Education, opportunities, and activities. Start with what matters to you.</p>
        <p className={styles.sampleNote}><strong>Preview catalog:</strong> Programs with a Sample badge are fictional. Resource links open external provider websites. Check each provider’s current requirements; this preview does not enroll students or award scholarships.</p>
        {children}
      </main>
      <footer className={styles.footer}><span>Free to explore. No account needed.</span><Link href="/terms?from=programs">Terms &amp; Privacy</Link><span>Tech Nova · ConnectPHL</span></footer>
    </div>
  </div>;
}

export function ResidencyWarning({warning}: {warning: string | null}) {
  return warning ? <p className={styles.warning}><CircleAlert size={19} aria-hidden="true" /><span>{warning}</span></p> : null;
}

export function ProgramResults({category, programs, profile, search}: {category: BrowseCategory; programs: VisibleProgram[]; profile?: EligibilityProfile; search?: ProgramSearch}) {
  const selected = category === "all" ? {label: "All categories", description: "Explore Education, Opportunities, and Activities together."} : PROGRAM_CATEGORIES.find(item => item.id === category)!;
  const resultsHref = programSearchHref(category, search ?? {query: "", match: "all"});
  return <>
    {category !== "all" && <RememberCategory category={category} />}
    <ProgramTabs key={category} category={category} />
    <section id="program-results" role="tabpanel" aria-labelledby={`category-${category}`} tabIndex={0} className={styles.results}>
      <div className={styles.resultHeading}><div><h2>{selected.label}</h2><p>{selected.description}</p></div><p>{programs.length} {programs.length === 1 ? "option" : "options"} in this preview</p></div>
      <p className={styles.matchNote}>{profile ? "Showing matches for your sample age and grade. Check each program’s full requirements." : "You’re browsing as a guest. A Smart Profile can narrow these results by age and grade."} <Link href={profileHref(resultsHref,!!profile)}>{profile ? "Edit sample profile" : "Try a Smart Profile"}</Link></p>
      {category === "education" && <aside className={styles.studyNote}><div><h3>Learn together.</h3><p>Explore study groups, or create a sample group with a subject and meeting time.</p></div><Link href="/study-groups">Explore study groups<ArrowRight size={17} aria-hidden="true" /></Link></aside>}
      {programs.length ? <ProgramOptions key={`${category}:${search?.query ?? ""}:${search?.match ?? "all"}`} demo category={category} initialSearch={search} items={programs.map(program=>({id:program.id,searchText:`${program.title} ${program.organization} ${program.type} ${program.summary}`,interestCount:program.matchingInterestCount,scheduleMatch:null,sampleSlots:program.sampleSlots,card:<ProgramCard program={program}/>}))}/>
        : <div className={styles.empty}><h3>No matches in this sample category</h3><p>Try another category or review your sample age and grade. Your profile is optional for guest browsing.</p><Link href={profileHref(resultsHref,true)}>Review sample profile</Link></div>}
    </section>
  </>;
}

function ProgramCard({program}: {program: VisibleProgram}) {
  return <article className={styles.card}>
    <div className={styles.cardTop}><span className={styles.type}>{program.type}</span><span className={styles.sampleBadge}>{program.resourceUrl?"Resource link":"Sample"}</span></div>
    <h3><Link href={`/programs/${program.id}`}>{program.title}</Link></h3>
    <p className={styles.organization}>{program.organization}</p><p className={styles.summary}>{program.summary}</p>
    <dl className={styles.facts}><div><dt>Cost</dt><dd>{program.cost}</dd></div><div><dt>Eligibility</dt><dd>{program.resourceUrl?"Check the provider’s requirements":`Ages ${program.minimumAge}–${program.maximumAge} · Grades ${program.minimumGrade}–${program.maximumGrade}`}{program.minimumGpa!==undefined?` · GPA ${program.minimumGpa}+`:""}</dd></div><div><dt>Deadline</dt><dd>{program.deadline}</dd></div></dl>
    <p className={styles.location}><MapPin size={15} aria-hidden="true" />{program.delivery}</p>
    <ResidencyWarning warning={program.residencyWarning} />
    <Link href={`/programs/${program.id}`} className={styles.detailLink} aria-label={`View details for ${program.title}`}>View details<ArrowRight size={17} aria-hidden="true" /></Link>
  </article>;
}

export function ProgramDetail({program, canReport = false}: {program: VisibleProgram; canReport?: boolean}) {
  const category = PROGRAM_CATEGORIES.find(item => item.id === program.category)!;
  return <article className={styles.detail}>
    <RememberCategory category={program.category} />
    <Link href={`/programs?category=${program.category}`} className={styles.back}><ArrowLeft size={16} aria-hidden="true" />Back to {category.label}</Link>
    <div className={styles.cardTop}><span className={styles.type}>{program.type}</span><span className={styles.sampleBadge}>{program.resourceUrl?"External resource":"Fictional sample"}</span></div>
    <h2>{program.title}</h2><p className={styles.organization}>{program.organization}</p><p className={styles.detailSummary}>{program.summary}</p>
    <ResidencyWarning warning={program.residencyWarning} />
    <div className={styles.detailGrid}>
      <section><h3>About this program</h3><p>{program.description}</p><h3>When and where</h3><p className={styles.iconLine}><CalendarDays size={18} aria-hidden="true" />{program.schedule}</p><p>{program.delivery} · {program.location}</p></section>
      <section className={styles.requirements}><h3>Before you apply</h3><dl className={styles.facts}>
        <div><dt>Cost</dt><dd>{program.cost}</dd></div><div><dt>Age</dt><dd>{program.resourceUrl?"Check provider requirements":`${program.minimumAge}–${program.maximumAge}`}</dd></div><div><dt>Grade</dt><dd>{program.resourceUrl?"Public resource":`${program.minimumGrade}–${program.maximumGrade}`}</dd></div>
        <div><dt>Residency</dt><dd>{program.resourceUrl?"Check the provider or award’s current residency rules":program.eligibleZips.length ? `Eligible ZIP codes: ${program.eligibleZips.join(", ")}` : "No ZIP restriction in this sample"}</dd></div>
        <div><dt>Application deadline</dt><dd>{program.deadline}</dd></div>
      </dl></section>
    </div>
    <section className={styles.application}><h3>{program.resourceUrl?"Open this study resource":"Application information"}</h3><p>{program.application}</p>{program.resourceUrl?<a href={program.resourceUrl} target="_blank" rel="noopener noreferrer" className={styles.detailLink}>Visit {program.organization}<ArrowRight size={17} aria-hidden="true"/></a>:<p><strong>Applications unavailable in this demo.</strong> No account, application, or payment is created here.</p>}</section>
    {canReport ? <StudyReportForm targetType="program" targetId={program.id} /> : <p className={styles.matchNote}><Link href={profileHref(`/programs/${program.id}`)}>Set up a sample profile</Link> to try reporting incorrect or inappropriate program information. We’ll bring you back here afterward.</p>}
    <Link href={`/programs?category=${program.category}`} className={styles.detailLink}>Keep exploring {category.label.toLowerCase()}<ArrowRight size={17} aria-hidden="true" /></Link>
  </article>;
}
