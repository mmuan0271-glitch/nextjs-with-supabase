"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState, Suspense, type ReactNode } from "react";
import { UserRound } from "lucide-react";
import { profileHref, type JourneyCategory } from "@/lib/journey";
import { programSearch, programSearchHref } from "@/lib/program-search";
import { StudentNavigation, type StudentDestination } from "./student-navigation";
import styles from "./journey-navigation.module.css";
import { JourneyGuide } from "./journey-guide";

const JourneyContext = createContext<{
  category: JourneyCategory; setCategory: (category: JourneyCategory) => void;
}>({ category: "education", setCategory: () => {} });

export function useJourney() { return useContext(JourneyContext); }

export function RememberCategory({ category }: { category: JourneyCategory }) {
  const { setCategory } = useJourney();
  useEffect(() => { setCategory(category); }, [category, setCategory]);
  return null;
}

function MainNavigation() {
  const path = usePathname();
  const params = useSearchParams();
  const { category } = useJourney();
  const show = ["/programs", "/planner", "/study-groups", "/profile", "/moderation", "/terms"]
    .some(route => path === route || path.startsWith(`${route}/`));
  if (!show) return null;

  const selected = params.get("category");
  const currentCategory = selected === "all" || selected === "education" || selected === "opportunities" || selected === "activities"
    ? selected : "education";
  const results = path === "/programs" ? programSearchHref(currentCategory, programSearch(params.get("q"), params.get("match"))) : undefined;
  const template = params.get("template");
  const profileReturn = results ?? (path === "/study-groups/new" && template
    ? `${path}?${new URLSearchParams({ template })}` : path);
  const active: StudentDestination | null = path.startsWith("/programs") ? "explore"
    : path === "/planner" ? "week"
    : path.startsWith("/study-groups") || path === "/moderation" ? "groups"
    : null;
  const profileActive = path === "/profile";

  return (
    <header className={styles.navigation}>
      <div className={styles.navFrame}>
        <Link className={styles.wordmark} href="/home" aria-label="ConnectPHL home"><span aria-hidden="true" />ConnectPHL</Link>
        <StudentNavigation
          active={active}
          className={styles.links}
          label="Main navigation"
          exploreHref={results ?? (active === "explore" ? `/programs?category=${category}` : undefined)}
        />
        <Link className={styles.profile} href={profileActive ? "/profile" : profileHref(profileReturn)} aria-current={profileActive ? "page" : undefined} aria-label="Smart Profile">
          <UserRound size={19} strokeWidth={1.85} aria-hidden="true" />
          <span>Profile</span>
        </Link>
      </div>
    </header>
  );
}

export function JourneyShell({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<JourneyCategory>("education");
  return <JourneyContext.Provider value={{ category, setCategory }}>
    <div>
      <Suspense fallback={null}><MainNavigation /></Suspense>
      <div className={styles.content}><Suspense fallback={null}><JourneyGuide /></Suspense>{children}</div>
    </div>
  </JourneyContext.Provider>;
}
