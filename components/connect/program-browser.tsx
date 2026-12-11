import Link from "next/link";
import { ArrowRight, CircleAlert } from "lucide-react";
import { PROGRAM_CATEGORIES, type VisibleProgram, type EligibilityProfile } from "@/lib/program-catalog";
import { ProgramSave } from "./bookmarks";
import { ListingFacts } from "./listing-facts";
import { programFilterTags } from "@/lib/program-times";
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
        tags: programFilterTags({
          free: /^free\b/i.test(program.cost),
          online: program.delivery === "Online" || program.delivery === "Hybrid",
          afterSchool: /after.school/i.test(program.type) || program.sampleSlots?.some(slot => {
            const [day, hour] = slot.split(":").map(Number);
            return day >= 1 && day <= 5 && hour >= 15;
          }),
        }),
        card: <ProgramCard program={program} />,
      }))} />
      <p className={styles.matchNote}><Link href={profileHref(resultsHref, !!profile)}>{profile ? "Edit sample profile" : "Try a Smart Profile"}</Link> to see programs that fit your age and grade.</p>
      {category === "education" && <Link className={styles.detailLink} href="/study-groups">Find a study group <ArrowRight size={17} aria-hidden="true" /></Link>}
    </section>
  </>;
}

function PreviewProgramFacts({ program }: { program: VisibleProgram }) {
  const eligibility = program.resourceEligibility
    ?? `Ages ${program.minimumAge}–${program.maximumAge} · Grades ${program.minimumGrade}–${program.maximumGrade}${program.minimumGpa !== undefined ? ` · GPA ${program.minimumGpa}+` : ""}`;
  return <ListingFacts className={styles.facts} cost={program.cost} eligibility={eligibility}
    location={program.location} schedule={program.schedule} />;
}

function ProgramCard({program}: {program: VisibleProgram}) {
  return <article className={styles.card}>
    <div className={styles.cardTop}><span className={styles.type}>{program.type}</span><span className={styles.sampleBadge}>{program.local ? "Philadelphia resource" : program.resourceUrl ? "Online resource" : "Sample"}</span></div>
    <h3><ProgramLink id={program.id}>{program.title}</ProgramLink></h3>
    <p className={styles.organization}>{program.organization}</p><p className={styles.summary}>{program.summary}</p>
    <PreviewProgramFacts program={program} />
    <ResidencyWarning warning={program.residencyWarning} />
    <div className={styles.cardActions}>
      <ProgramLink id={program.id} className={styles.detailLink} aria-label={`View details for ${program.title}`}>View details<ArrowRight size={17} aria-hidden="true" /></ProgramLink>
      <ProgramSave id={program.id} title={program.title} />
    </div>
  </article>;
}

export function ProgramDetail({program, canReport = false}: {program: VisibleProgram; canReport?: boolean}) {
  return <article className={styles.detail}>
    <RememberCategory category={program.category} />
    <BackToPrograms category={program.category} className={styles.back} />
    <div className={styles.cardTop}><span className={styles.type}>{program.type}</span><span className={styles.sampleBadge}>{program.resourceUrl ? "Provider resource" : "Fictional sample"}</span></div>
    <h1>{program.title}</h1><p className={styles.organization}>{program.organization}</p><p className={styles.detailSummary}>{program.summary}</p>
    <ResidencyWarning warning={program.residencyWarning} />
    <PreviewProgramFacts program={program} />
    <div className={styles.cardActions}><ProgramSave id={program.id} title={program.title} showSavedLink /></div>
    {program.description !== program.summary && <section className={styles.application}><h3>About this program</h3><p>{program.description}</p></section>}
    <section className={styles.application}><h3>Before you apply</h3><dl className={styles.facts}>
      <div><dt>Residency</dt><dd>{program.resourceUrl ? "Check with the provider" : program.eligibleZips.length ? `Eligible ZIP codes: ${program.eligibleZips.join(", ")}` : "No ZIP restriction in this sample"}</dd></div>
      <div><dt>Application deadline</dt><dd>{program.deadline}</dd></div>
    </dl></section>
    <section className={styles.application}><h3>{program.resourceUrl ? "Provider information" : "Application information"}</h3><p>{program.application}</p>{program.resourceUrl ? <a href={program.resourceUrl} target="_blank" rel="noopener noreferrer" className={styles.detailLink}>Visit {program.organization}<ArrowRight size={17} aria-hidden="true"/></a> : <p><strong>Applications unavailable in this demo.</strong> No account, application, or payment is created here.</p>}</section>
    {canReport ? <StudyReportForm targetType="program" targetId={program.id} /> : IS_MAIN_APP_TERMS_DEMO && <p className={styles.matchNote}><Link href={profileHref(`/programs/${program.id}`)}>Set up a sample profile</Link> to try reporting incorrect or inappropriate program information. We’ll bring you back here afterward.</p>}
  </article>;
}
