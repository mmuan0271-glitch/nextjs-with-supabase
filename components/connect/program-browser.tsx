import Link from "next/link";
import { ArrowRight, CalendarDays, CircleAlert, MapPin } from "lucide-react";
import { PROGRAM_CATEGORIES, type VisibleProgram, type EligibilityProfile } from "@/lib/program-catalog";
import { BackToPrograms, ProgramLink } from "./program-links";
import { ProgramTabs } from "./program-tabs";
import { StudyReportForm } from "./study-report-form";
import { profileHref } from "@/lib/journey";
import { RememberCategory } from "./journey-navigation";
import styles from "./program-browser.module.css";
import {ProgramOptions} from "./program-options";
import { programSearchHref, type BrowseCategory, type ProgramSearch } from "@/lib/program-search";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";

export function ProgramFrame({children, title = "Browse programs"}: {children: React.ReactNode; title?: string | false}) {
  return <div className={styles.page}>
    <a href="#program-content" className={styles.skip}>Skip to programs</a>
    <div className={styles.frame}>
      <main id="program-content" tabIndex={-1}>
        {title && <h1>{title}</h1>}
        {IS_MAIN_APP_TERMS_DEMO && <p className={styles.sampleNote}>Listings marked Sample are fictional.</p>}
        {children}
      </main>
      <footer className={styles.footer}><span>Free to explore. No account needed.</span><Link href="/terms?from=programs">Terms &amp; Privacy</Link><span>Built by Tech Nova</span></footer>
    </div>
  </div>;
}

export function ResidencyWarning({warning}: {warning: string | null}) {
  return warning ? <p className={styles.warning}><CircleAlert size={19} aria-hidden="true" /><span>{warning}</span></p> : null;
}

export function ProgramResults({category, programs, profile, search}: {category: BrowseCategory; programs: VisibleProgram[]; profile?: EligibilityProfile; search?: ProgramSearch}) {
  const selected = category === "all" ? {label: "All programs"} : PROGRAM_CATEGORIES.find(item => item.id === category)!;
  const resultsHref = programSearchHref(category, search ?? {query: "", match: "all"});
  return <>
    {category !== "all" && <RememberCategory category={category} />}
    <ProgramTabs key={category} category={category} />
    <section id="program-results" role="tabpanel" aria-labelledby={`category-${category}`} tabIndex={0} className={styles.results}>
      <div className={styles.resultHeading}><h2>{selected.label}</h2></div>
      <ProgramOptions key={category} demo category={category} initialSearch={search} items={programs.map(program => ({
        id: program.id,
        searchText: `${program.title} ${program.organization} ${program.type} ${program.summary} ${program.keywords?.join(" ") ?? ""}`,
        interestCount: program.matchingInterestCount,
        scheduleMatch: null,
        sampleSlots: program.sampleSlots,
        card: <ProgramCard program={program} />,
      }))} />
      <p className={styles.matchNote}><Link href={profileHref(resultsHref, !!profile)}>{profile ? "Edit sample profile" : "Try a Smart Profile"}</Link> to see programs that fit your age and grade.</p>
      {category === "education" && <Link className={styles.detailLink} href="/study-groups">Find a study group <ArrowRight size={17} aria-hidden="true" /></Link>}
    </section>
  </>;
}

function ProgramCard({program}: {program: VisibleProgram}) {
  return <article className={styles.card}>
    <div className={styles.cardTop}><span className={styles.type}>{program.type}</span><span className={styles.sampleBadge}>{program.local ? "Philadelphia" : program.resourceUrl ? "Online resource" : "Sample"}</span></div>
    <h3><ProgramLink id={program.id}>{program.title}</ProgramLink></h3>
    <p className={styles.organization}>{program.organization}</p><p className={styles.summary}>{program.summary}</p>
    <dl className={styles.facts}><div><dt>Cost</dt><dd>{program.cost}</dd></div><div><dt>Eligibility</dt><dd>{program.resourceEligibility ?? `Ages ${program.minimumAge}–${program.maximumAge}`}</dd></div></dl>
    <p className={styles.location}><MapPin size={15} aria-hidden="true" />{program.location}</p>
    <ResidencyWarning warning={program.residencyWarning} />
    <ProgramLink id={program.id} className={styles.detailLink} aria-label={`View details for ${program.title}`}>View details<ArrowRight size={17} aria-hidden="true" /></ProgramLink>
  </article>;
}

export function ProgramDetail({program, canReport = false}: {program: VisibleProgram; canReport?: boolean}) {
  return <article className={styles.detail}>
    <RememberCategory category={program.category} />
    <BackToPrograms category={program.category} className={styles.back} />
    <div className={styles.cardTop}><span className={styles.type}>{program.type}</span><span className={styles.sampleBadge}>{program.resourceUrl?"External resource":"Fictional sample"}</span></div>
    <h1>{program.title}</h1><p className={styles.organization}>{program.organization}</p><p className={styles.detailSummary}>{program.summary}</p>
    <ResidencyWarning warning={program.residencyWarning} />
    <div className={styles.detailGrid}>
      <section>{program.description !== program.summary && <><h3>About this program</h3><p>{program.description}</p></>}<h3>When and where</h3><p className={styles.iconLine}><CalendarDays size={18} aria-hidden="true" />{program.schedule}</p><p>{program.resourceUrl ? program.location : `${program.delivery} · ${program.location}`}</p></section>
      <section className={styles.requirements}><h3>Before you apply</h3><dl className={styles.facts}>
        <div><dt>Cost</dt><dd>{program.cost}</dd></div><div><dt>Eligibility</dt><dd>{program.resourceEligibility ?? `Ages ${program.minimumAge}–${program.maximumAge} · Grades ${program.minimumGrade}–${program.maximumGrade}`}</dd></div>
        {program.minimumGpa !== undefined && <div><dt>Minimum GPA</dt><dd>{program.minimumGpa}</dd></div>}
        <div><dt>Residency</dt><dd>{program.resourceUrl?"Check the provider or award’s current residency rules":program.eligibleZips.length ? `Eligible ZIP codes: ${program.eligibleZips.join(", ")}` : "No ZIP restriction in this sample"}</dd></div>
        <div><dt>Application deadline</dt><dd>{program.deadline}</dd></div>
      </dl></section>
    </div>
    <section className={styles.application}><h3>{program.resourceUrl ? "Provider information" : "Application information"}</h3><p>{program.application}</p>{program.resourceUrl ? <a href={program.resourceUrl} target="_blank" rel="noopener noreferrer" className={styles.detailLink}>Visit {program.organization}<ArrowRight size={17} aria-hidden="true"/></a> : <p><strong>Applications unavailable in this demo.</strong> No account, application, or payment is created here.</p>}</section>
    {canReport ? <StudyReportForm targetType="program" targetId={program.id} /> : IS_MAIN_APP_TERMS_DEMO && <p className={styles.matchNote}><Link href={profileHref(`/programs/${program.id}`)}>Set up a sample profile</Link> to try reporting incorrect or inappropriate program information. We’ll bring you back here afterward.</p>}
  </article>;
}
