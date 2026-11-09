import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CircleCheck,
  MapPin,
  Palette,
  UserRound,
  UsersRound,
} from "lucide-react";
import { BrandLogo, LearningIllustration } from "./entry-layout";
import { AccountControls } from "./account-controls";
import styles from "./home-screen.module.css";

const categories = [
  {
    id: "education", name: "Education", icon: BookOpen,
    description: "A little support. A lot of possibility.",
    summary: "Tutoring, test prep, courses, and academic support.",
    topics: [
      { name: "Tutoring", description: "Get help understanding a subject." },
      { name: "Test prep", description: "Build confidence for your next exam." },
      { name: "Courses & certifications", description: "Explore degree programs, certification courses, and bootcamps." },
      { name: "Academic support", description: "Strengthen your study skills and keep learning." },
    ],
  },
  {
    id: "opportunities", name: "Opportunities", icon: BriefcaseBusiness,
    description: "Big ideas start with a first step.",
    summary: "Internships, scholarships, mentorships, and more.",
    topics: [
      { name: "Internships", description: "Explore experience in the workplace." },
      { name: "Scholarships", description: "Learn about support for your education." },
      { name: "Mentorships", description: "Find guidance for your next steps." },
      { name: "Volunteering", description: "Discover ways to give back." },
      { name: "Career & summer programs", description: "Explore skills and future careers." },
    ],
  },
  {
    id: "activities", name: "Activities", icon: Palette,
    description: "Find your people. Try something new.",
    summary: "Sports, arts, clubs, and after-school programs.",
    topics: [
      { name: "Sports", description: "Get active and be part of a team." },
      { name: "Arts & music", description: "Make room for your creative side." },
      { name: "Clubs & gaming", description: "Connect over the things you enjoy." },
      { name: "After-school programs", description: "Keep exploring beyond the school day." },
    ],
  },
];

export function HomeScreen({
  homeHref = "/home", entryHref = "/auth/login", plannerHref = "/planner",
  termsHref, accountControls, onEntry,
}: {
  homeHref?: string; entryHref?: string; plannerHref?: string;
  termsHref?: string; accountControls?: React.ReactNode;
  onEntry?: React.MouseEventHandler<HTMLAnchorElement>;
} = {}) {
  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#home-content">Skip to content</a>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link href={homeHref} className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
          {onEntry ? <nav aria-label="Getting started">
            <ol className={styles.progress}>
              <li><Link href={entryHref} onClick={onEntry} className={styles.previousStep}>
                <span className={styles.stepNumber}>1</span>Get started
              </Link></li>
              <li className={styles.currentStep} aria-current="step">
                <ArrowRight size={15} aria-hidden="true" />
                <span className={styles.stepNumber}>2</span>Explore your city
              </li>
            </ol>
          </nav> : <span className={styles.city}><MapPin size={15} aria-hidden="true" />Philadelphia</span>}
        </header>

        {accountControls === undefined ? <AccountControls /> : accountControls}

        <main id="home-content" tabIndex={-1}>
          <section className={styles.hero} aria-labelledby="welcome-heading">
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Welcome to ConnectPHL</p>
              <h1 id="welcome-heading" className={styles.heading}>Your city.<br /><span>Your possibilities.</span></h1>
              <p className={styles.introduction}>A little help with school. A new opportunity. Something you love doing. Find your next step, right here in Philadelphia.</p>
              <a href="#categories" className={styles.primary}>Choose a category <ArrowRight size={19} aria-hidden="true" /></a>
              <p className={styles.guestNote}><CircleCheck size={18} aria-hidden="true" />Free to explore. No account needed.</p>
            </div>
            <div className={styles.heroArt}>
              <div className={styles.artCircle} aria-hidden="true" />
              <LearningIllustration className={styles.illustration} />
              <p>Your next step starts here.</p>
            </div>
          </section>

          <section id="categories" className={styles.categories} aria-labelledby="categories-heading">
            <div className={styles.sectionIntro}>
              <p className={styles.sectionEyebrow}>Made for your next chapter</p>
              <h2 id="categories-heading">What would you like to explore?</h2>
              <p>Start with what matters to you. Select a category to browse matching programs.</p>
            </div>
            <div className={styles.categoryGrid}>
              {categories.map(category => {
                const Icon = category.icon;
                return (
                  <Link key={category.id} className={styles.categoryCard} id={category.id}
                    href={`/programs?category=${category.id}`} aria-label={`Browse ${category.name}`}>
                    <div className={styles.cardSummary}>
                      <span className={styles.categoryIcon}><Icon size={26} strokeWidth={1.65} aria-hidden="true" /></span>
                      <span className={styles.cardCopy}>
                        <span className={styles.cardTitle}>{category.name}</span>
                        <span className={styles.cardDescription}>{category.summary}</span>
                      </span>
                      <span className={styles.cardAction}>Browse {category.name.toLowerCase()}<ArrowRight size={19} aria-hidden="true" /></span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <nav aria-label="Your ConnectPHL tools" className={styles.tools}>
            <Link href="/profile"><UserRound size={24} aria-hidden="true" /><span><strong>Your Smart Profile</strong><span>Make your matches feel more like you.</span></span><ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/study-groups"><UsersRound size={24} aria-hidden="true" /><span><strong>Learn better, together</strong><span>Find a group or start one of your own.</span></span><ArrowRight size={18} aria-hidden="true" /></Link>
          </nav>
          <aside className={styles.planner} aria-labelledby="planner-heading">
            <span className={styles.plannerIcon}><CalendarDays size={28} strokeWidth={1.6} aria-hidden="true" /></span>
            <div className={styles.plannerCopy}>
              <h2 id="planner-heading">Your week, your way.</h2>
              <p>Make room for what’s next. Choose the times you’re free with your weekly planner.</p>
            </div>
            <Link href={plannerHref} className={styles.plannerLink}>Plan your free time<ArrowRight size={18} aria-hidden="true" /></Link>
          </aside>
        </main>

        <footer className={styles.footer}>
          <p><MapPin size={16} aria-hidden="true" />Made for Philadelphia students.</p>
          {termsHref && <Link href={termsHref} className={styles.footerLink}>Terms &amp; Privacy</Link>}
          <span>Tech Nova · ConnectPHL</span>
        </footer>
      </div>
    </div>
  );
}
