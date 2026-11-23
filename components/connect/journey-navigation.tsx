"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, Suspense, type ReactNode } from "react";
import { CalendarDays, Compass, House, UserRound, UsersRound } from "lucide-react";
import { profileHref, type JourneyCategory } from "@/lib/journey";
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
  const { category } = useJourney();
  const show = ["/programs", "/planner", "/study-groups", "/profile", "/moderation", "/terms"]
    .some(route => path === route || path.startsWith(`${route}/`));
  const back = path === "/programs" ? `/programs?category=${category}` : path;
  const tabs = [
    { href: "/home", label: "Home", icon: House, active: path === "/home" },
    { href: `/programs?category=${category}`, label: "Explore", icon: Compass, active: path.startsWith("/programs") },
    { href: "/planner", label: "My week", icon: CalendarDays, active: path === "/planner" },
    { href: "/study-groups", label: "Study groups", icon: UsersRound, active: path.startsWith("/study-groups") || path === "/moderation" },
    { href: path === "/profile" || path === "/home" ? "/profile" : profileHref(back), label: "Profile", icon: UserRound, active: path === "/profile" },
  ];
  if (!show) return null;
  return <div className={styles.navigation}>
      <div className={styles.navFrame}>
        <span className={styles.wordmark}>Your ConnectPHL</span>
        <nav aria-label="Main navigation">{tabs.map(tab => {
          const Icon = tab.icon;
          return <Link key={tab.label} href={tab.href} aria-current={tab.active ? "page" : undefined}>
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" /><span>{tab.label}</span>
          </Link>;
        })}</nav>
      </div>
    </div>;
}

function PageGuide({ category }: { category: JourneyCategory }) {
  const path = usePathname();
  return path === "/home" ? null : <JourneyGuide category={category} />;
}

export function JourneyShell({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<JourneyCategory>("education");
  return <JourneyContext.Provider value={{ category, setCategory }}>
    <div className={styles.shell}>
      <Suspense fallback={null}><MainNavigation /></Suspense>
      <div className={styles.content}><Suspense fallback={null}><PageGuide category={category} /></Suspense>{children}</div>
    </div>
  </JourneyContext.Provider>;
}
