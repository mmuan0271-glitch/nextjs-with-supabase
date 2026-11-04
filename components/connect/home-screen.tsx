import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CircleCheck,
  MapPin,
  Palette,
  CalendarDays,
} from "lucide-react";
import { BrandLogo, LearningIllustration } from "./entry-layout";
import styles from "./home-screen.module.css";
import { AccountControls } from "./account-controls";

const categories = [
  {
    id: "education",
    name: "Education",
    icon: BookOpen,
    description: "A little support. A lot of possibility.",
    summary: "Tutoring, test prep, and academic support.",
    topics: [
      { name: "Tutoring", description: "Get help understanding a subject." },
      { name: "Test prep", description: "Build confidence for your next exam." },
      {
        name: "Academic support",
        description: "Strengthen your study skills and keep learning.",
      },
    ],
  },
  {
    id: "opportunities",
    name: "Opportunities",
    icon: BriefcaseBusiness,
    description: "Big ideas start with a first step.",
    summary:
      "Internships, scholarships, mentorships, volunteering, and career programs.",
    topics: [
      { name: "Internships", description: "Explore experience in the workplace." },
      { name: "Scholarships", description: "Learn about support for your education." },
      { name: "Mentorships", description: "Find guidance for your next steps." },
      { name: "Volunteering", description: "Discover ways to give back." },
      { name: "Career programs", description: "Explore skills and future careers." },
    ],
  },
  {
    id: "activities",
    name: "Activities",
    icon: Palette,
    description: "Find your people. Try something new.",
    summary: "Sports, arts, clubs, and after-school programs.",
    topics: [
      { name: "Sports", description: "Get active and be part of a team." },
      { name: "Arts", description: "Make room for your creative side." },
      { name: "Clubs", description: "Connect over the things you enjoy." },
      {
        name: "After-school programs",
        description: "Keep exploring beyond the school day.",
      },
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
      <a className={styles.skipLink} href="#home-content">
        Skip to content
      </a>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link href={homeHref} className={styles.brand} aria-label="ConnectPHL home">
            <BrandLogo />
          </Link>
          <nav aria-label="Getting started">
            <ol className={styles.progress}>
              <li>
                <Link href={entryHref} onClick={onEntry} className={styles.previousStep}>
                  <span className={styles.stepNumber}>1</span>
                  Get started
                </Link>
              </li>
              <li className={styles.currentStep} aria-current="step">
                <ArrowRight size={16} aria-hidden="true" />
                <span className={styles.stepNumber}>2</span>
                Choose a category
              </li>
            </ol>
          </nav>
        </header>

        {accountControls === undefined ? <AccountControls /> : accountControls}

        <main id="home-content" tabIndex={-1}>
          <section className={styles.hero} aria-labelledby="welcome-heading">
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Welcome to ConnectPHL</p>
              <h1 id="welcome-heading" className={styles.heading}>
                Choose a category.
              </h1>
              <p className={styles.introduction}>
                What would you like to explore today? Find support, discover
                opportunities, and connect with activities in Philadelphia.
              </p>
              <p className={styles.guestNote}>
                <CircleCheck size={19} aria-hidden="true" />
                Explore freely. No account needed.
              </p>
              <Link href={plannerHref} className={styles.plannerLink}>
                <CalendarDays size={18} aria-hidden="true" /> Plan your free time
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.heroArt}>
              <LearningIllustration className={styles.illustration} />
            </div>
          </section>

          <section className={styles.categories} aria-labelledby="categories-heading">
            <div className={styles.sectionIntro}>
              <h2 id="categories-heading">Your next step starts here.</h2>
              <p>Select a category to see what’s inside.</p>
            </div>
            <div className={styles.categoryGrid}>
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <details
                    key={category.id}
                    className={styles.categoryCard}
                    name="home-categories"
                    id={category.id}
                  >
                    <summary className={styles.cardSummary}>
                      <span className={styles.categoryIcon}>
                        <Icon size={27} strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span className={styles.cardCopy}>
                        <span className={styles.cardTitle}>{category.name}</span>
                        <span className={styles.cardDescription}>
                          {category.summary}
                        </span>
                      </span>
                      <span className={styles.cardAction}>
                        <span>Explore {category.name.toLowerCase()}</span>
                        <ArrowUpRight size={21} aria-hidden="true" />
                      </span>
                    </summary>
                    <div className={styles.categoryDetails}>
                      <p className={styles.categoryDescription}>
                        {category.description}
                      </p>
                      <ul>
                        {category.topics.map((topic) => (
                          <li key={topic.name}>
                            <p className={styles.topicName}>{topic.name}</p>
                            <p>{topic.description}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <p>
            <MapPin size={16} aria-hidden="true" />
            Made for Philadelphia students.
          </p>
          {termsHref && <Link href={termsHref} className={styles.footerLink}>Terms &amp; Privacy</Link>}
          <span>Tech Nova · ConnectPHL</span>
        </footer>
      </div>
    </div>
  );
}
