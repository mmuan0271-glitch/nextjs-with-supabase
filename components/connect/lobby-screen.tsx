"use client";

import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, ArrowUpRight, Bell, Bookmark, BriefcaseBusiness, CalendarDays, ChevronRight, GraduationCap, MapPin, Search, SlidersHorizontal, UserRound, UsersRound } from "lucide-react";
import type { HomeData, HomeListing } from "@/lib/homepage-data";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { useMainAppDemo } from "./main-app-demo";
import { LogoutButton } from "@/components/logout-button";
import { LearningIllustration } from "./entry-layout";
import { StudentNavigation } from "./student-navigation";
import { AppTour } from "./app-tour";
import styles from "./lobby-screen.module.css";

const categories = [
  { id: "education", label: "Education", icon: GraduationCap, summary: "Tutoring, academic support & educational programs" },
  { id: "opportunities", label: "Opportunities", icon: BriefcaseBusiness, summary: "Internships, scholarships, mentorships & career programs" },
  { id: "activities", label: "Activities", icon: Activity, summary: "Sports, clubs, arts & after-school programs" },
] as const;

function closeMenu(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== "Escape") return;
  event.currentTarget.open = false;
  event.currentTarget.querySelector("summary")?.focus();
}

export function StudentLobby({ data }: { data: HomeData }) {
  const demo = useMainAppDemo();
  const router = useRouter();
  const signedIn = data.signedIn || (IS_MAIN_APP_TERMS_DEMO && demo.signedIn);
  const scope = IS_MAIN_APP_TERMS_DEMO && demo.signedIn && !data.signedIn ? "demo:signed-in" : data.bookmarkScope;
  const storageKey = `connectphl-saved-tab-v1:${scope}`;
  const [saved, setSaved] = useState<{ scope: string; ids: string[] }>({ scope: "", ids: [] });
  const [message, setMessage] = useState("");
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [date, setDate] = useState("");
  const savedIds = saved.scope === scope ? saved.ids : [];
  const savedListings = data.listings.filter(item => savedIds.includes(item.id));
  const ready = saved.scope === scope;

  useEffect(() => {
    setDate(new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/New_York" }).format(new Date()));
    try {
      const raw = sessionStorage.getItem(storageKey);
      const ids: unknown = raw && raw.length < 20000 ? JSON.parse(raw) : [];
      setSaved({ scope, ids: Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string" && id.length < 150).slice(0, 100) : [] });
      setStorageAvailable(true);
    } catch { setSaved({ scope, ids: [] }); setStorageAvailable(false); }
    setMessage("");
  }, [scope, storageKey]);

  useEffect(() => {
    function outside(event: PointerEvent) {
      document.querySelectorAll<HTMLDetailsElement>("details[data-lobby-menu][open]").forEach(menu => {
        if (!menu.contains(event.target as Node)) menu.open = false;
      });
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  function toggle(item: HomeListing) {
    if (!ready) return;
    const removing = savedIds.includes(item.id);
    if (!removing && savedIds.length >= 100) { setMessage("You can save up to 100 options in this tab. Remove one to save another."); return; }
    const ids = removing ? savedIds.filter(id => id !== item.id) : [...savedIds, item.id];
    setSaved({ scope, ids });
    try { sessionStorage.setItem(storageKey, JSON.stringify(ids)); }
    catch { setStorageAvailable(false); }
    setMessage(`${item.title} ${removing ? "removed from" : "added to"} Saved.`);
  }

  async function sampleSignOut() {
    if (await demo.signOut()) {
      try { sessionStorage.removeItem(storageKey); } catch {}
      setSaved({ scope, ids: [] });
      router.replace("/home");
    }
  }

  const featured = categories.flatMap(category => {
    const options = data.listings.filter(item => item.category === category.id);
    const item = options.find(option => option.local) ?? options.find(option => !option.sample) ?? options[0];
    return item ? [item] : [];
  });

  function card(item: HomeListing, prefix: string) {
    const category = categories.find(category => category.id === item.category)!;
    const Icon = category.icon;
    const isSaved = savedIds.includes(item.id);
    const external = item.href.startsWith("https://");
    return <article className={styles.programCard} key={`${prefix}-${item.id}`}>
      <div className={`${styles.cardArt} ${styles[item.category]}`} aria-hidden="true"><Icon size={42} strokeWidth={1.8} /><span /></div>
      <div className={styles.cardBody}>
        <div className={styles.cardTop}><p>{category.label}{item.sample && <span className={styles.sampleBadge}>Sample</span>}</p>
          <button type="button" data-tour={prefix === "featured" ? "bookmark" : undefined} className={styles.bookmark} aria-label={`${isSaved ? "Unsave" : "Save"} ${item.title}`} aria-pressed={isSaved} disabled={!ready} onClick={() => toggle(item)}><Bookmark size={22} fill={isSaved ? "currentColor" : "none"} /></button>
        </div>
        <h3>{item.title}</h3><p className={styles.location}><MapPin size={17} aria-hidden="true" />{item.location}</p>
        <p className={styles.summary}>{item.summary}</p>
        {item.warning && <p className={styles.warning}>{item.warning}</p>}
        <p className={styles.cost}>{[item.cost, item.eligibility].filter(Boolean).join(" · ")}</p>
        {external ? <a href={item.href} target="_blank" rel="noopener noreferrer" className={styles.detail}>Visit resource <ChevronRight size={18} aria-hidden="true" /></a>
          : <Link href={item.href} className={styles.detail} aria-label={`View details for ${item.title}`}>View Details <ChevronRight size={18} aria-hidden="true" /></Link>}
      </div>
    </article>;
  }

  return <div className={styles.page}>
    <a href="#student-home" className={styles.skip}>Skip to content</a>
    <header className={styles.header} data-tour-header>
      <div className={styles.headerInner}>
        <Link href="/home" className={styles.brand} aria-label="ConnectPHL home"><span className={styles.brandMark} aria-hidden="true" /><span>Connect<span>PHL</span></span></Link>
        <StudentNavigation className={styles.nav} savedCount={savedListings.length} />
        <div className={styles.headerActions}>
          {signedIn && <details className={styles.menu} data-lobby-menu onKeyDown={closeMenu}>
            <summary className={styles.notification} aria-label="Notifications"><Bell size={25} aria-hidden="true" /></summary>
            <div className={styles.menuPanel}><h2>You’re all caught up</h2><p>No notifications to show. Check program details for deadlines and updates.</p><Link href="/programs?category=all">Explore programs <ArrowRight size={16} /></Link></div>
          </details>}
          {!signedIn && <Link href="/auth/login" className={styles.signIn}>Sign in</Link>}
          <details className={styles.menu} data-lobby-menu onKeyDown={closeMenu}>
            <summary className={styles.avatar} aria-label={signedIn ? "Student account" : "Guest options"}>{signedIn ? "S" : <UserRound size={23} aria-hidden="true" />}</summary>
            <div className={styles.menuPanel}><h2>{signedIn ? "Your student account" : "Welcome, guest"}</h2>
              <Link href="/profile">Smart Profile</Link><Link href="/planner">My week</Link><Link href="/study-groups">Study groups</Link><Link href="/terms">Terms &amp; privacy</Link>
              {signedIn ? IS_MAIN_APP_TERMS_DEMO ? <button type="button" onClick={sampleSignOut} disabled={!demo.ready}>Sign out</button> : <LogoutButton className={styles.menuSignOut} />
                : <><Link href="/auth/login">Sign in</Link><Link href="/auth/sign-up">Create account</Link></>}
            </div>
          </details>
        </div>
      </div>
    </header>
    <main id="student-home" tabIndex={-1} className={styles.main}>
      <section className={styles.hero} aria-labelledby="student-welcome">
        <div className={styles.heroCopy}>
        <p className={styles.date}><MapPin size={15} aria-hidden="true" />Philadelphia{date && <span> · {date}</span>}</p>
        <h1 id="student-welcome">{signedIn ? <>Welcome back, <span>Student!</span></> : <>Welcome to <span>ConnectPHL!</span></>}</h1>
        <p className={styles.introduction}>Find tutoring, internships, and activities for Philadelphia students.</p>
        <form action="/programs" method="get" role="search" className={styles.searchForm}>
          <div className={styles.searchRow}><div className={styles.searchBox} data-tour="search"><Search size={22} aria-hidden="true" /><label className="sr-only" htmlFor="home-search">Search programs and opportunities</label><input id="home-search" type="search" name="q" maxLength={100} placeholder="Tutoring, scholarships, music…" /><button type="submit">Search</button></div>
            <details className={styles.filters} data-lobby-menu onKeyDown={closeMenu}><summary><SlidersHorizontal size={20} aria-hidden="true" />Filters</summary>
              <div className={styles.filterPanel}><label>Category<select name="category" defaultValue="all"><option value="all">All categories</option>{categories.map(category => <option key={category.id} value={category.id}>{category.label}</option>)}</select></label><label>Match preferences<select name="match" defaultValue="all"><option value="all">All eligible options</option><option value="interests">Matches my interests</option><option value="schedule">Fits my availability</option></select></label><p>Interest and schedule matches use your optional Smart Profile and weekly planner.</p><button type="submit">Apply filters</button></div>
            </details>
          </div>
        </form>
        {!signedIn && <p className={styles.guest}>Free to browse. No account needed.</p>}
        <AppTour />
        </div>
        <div className={styles.heroArt} aria-hidden="true"><LearningIllustration sizes="(max-width: 760px) 1px, (max-width: 1320px) 35vw, 420px" /></div>
      </section>
      <section id="categories" className={styles.section} aria-labelledby="categories-heading">
        <h2 id="categories-heading">Explore categories</h2>
        <div className={styles.categoryGrid}>{categories.map(category => { const Icon = category.icon; return <Link key={category.id} data-tour={category.id === "education" ? "category" : undefined} href={`/programs?category=${category.id}`} className={styles.categoryCard} aria-label={`Browse ${category.label}`}><span className={`${styles.categoryIcon} ${styles[category.id]}`}><Icon size={26} strokeWidth={1.8} aria-hidden="true" /></span><span><strong>{category.label}</strong><span>{category.summary}</span></span><ChevronRight size={21} aria-hidden="true" /></Link>; })}</div>
      </section>
      <section className={styles.section} aria-labelledby="featured-heading">
        <div className={styles.sectionTitle}><h2 id="featured-heading">Featured opportunities</h2><Link href="/programs?category=all">See all <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        {data.notice && <p className={styles.warning} role="status">{data.notice}</p>}
        <div className={styles.programGrid}>{featured.map(item => card(item, "featured"))}</div>
        {!featured.length && <p className={styles.empty}>No featured options are available right now. <Link href="/programs?category=all">Browse all categories</Link>.</p>}
      </section>
      <section id="saved" className={styles.section} aria-labelledby="saved-heading">
        <h2 id="saved-heading">Saved for later</h2>
        <p className={styles.saveNote}>{storageAvailable ? "Bookmarks stay in this browser tab. Only options available to you are shown here." : "Browser storage is unavailable. Bookmarks will last for this visit only."}</p>
        <p role="status" className={styles.feedback}>{message}</p>
        {savedListings.length ? <div className={styles.programGrid}>{savedListings.map(item => card(item, "saved"))}</div> : <div className={styles.empty}><Bookmark size={24} aria-hidden="true" /><div><h3>No saved programs yet</h3><p>Use the bookmark button on a featured card to save it here.</p></div></div>}
      </section>
      <section className={styles.section} aria-labelledby="tools-heading"><h2 id="tools-heading">Student tools</h2><nav className={styles.tools} aria-label="Your ConnectPHL tools"><Link href="/profile" data-tour="profile"><UserRound aria-hidden="true" /><span><strong>Smart Profile</strong><span>Match programs to your grade and interests.</span></span><ChevronRight aria-hidden="true" /></Link><Link href="/planner" data-tour="planner"><CalendarDays aria-hidden="true" /><span><strong>My week</strong><span>Save the times you’re free.</span></span><ChevronRight aria-hidden="true" /></Link><Link href="/study-groups" data-tour="groups"><UsersRound aria-hidden="true" /><span><strong>Study groups</strong><span>Find a group or start one of your own.</span></span><ChevronRight aria-hidden="true" /></Link></nav></section>
      <footer className={styles.footer}><span>Built by Tech Nova</span><Link href="/terms">Terms &amp; Privacy</Link><Link href="/home#categories">Explore categories</Link></footer>
    </main>
  </div>;
}
