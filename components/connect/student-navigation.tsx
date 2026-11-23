"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, CalendarDays, Compass, House, UsersRound } from "lucide-react";
import styles from "./student-navigation.module.css";

const destinations = [
  { id: "home", label: "Home", href: "/home", icon: House },
  { id: "explore", label: "Explore", href: "/programs?category=all", icon: Compass },
  { id: "saved", label: "Saved", href: "/home#saved", icon: Bookmark },
  { id: "week", label: "My week", shortLabel: "Week", href: "/planner", icon: CalendarDays },
  { id: "groups", label: "Study groups", shortLabel: "Groups", href: "/study-groups", icon: UsersRound },
] as const;

export type StudentDestination = (typeof destinations)[number]["id"];

export function StudentNavigation({
  active = "home",
  className,
  exploreHref,
  label = "Student navigation",
  savedCount = 0,
}: {
  active?: StudentDestination | null;
  className?: string;
  exploreHref?: string;
  label?: string;
  savedCount?: number;
}) {
  const [savedSelected, setSavedSelected] = useState(false);
  const onHome = active === "home";

  useEffect(() => {
    if (!onHome) return;
    const update = () => setSavedSelected(window.location.hash === "#saved");
    update();
    // Home can stream in after Next has attempted to scroll to the fragment.
    // Wait until its section is mounted when entering through Saved.
    const savedFrame = window.location.hash === "#saved"
      ? window.requestAnimationFrame(() => {
        const section = Array.from(document.querySelectorAll("#saved"))
          .find(element => element.getClientRects().length > 0);
        section?.scrollIntoView({ block: "start" });
      })
      : undefined;
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      if (savedFrame !== undefined) window.cancelAnimationFrame(savedFrame);
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, [onHome]);

  const current = onHome && savedSelected ? "saved" : active;

  return (
    <nav className={className ? `${styles.nav} ${className}` : styles.nav} aria-label={label}>
      {destinations.map(destination => {
        const Icon = destination.icon;
        const shortLabel = "shortLabel" in destination ? destination.shortLabel : undefined;
        const showCount = destination.id === "saved" && savedCount > 0;
        return (
          <Link
            key={destination.id}
            href={destination.id === "explore" ? exploreHref ?? destination.href : destination.href}
            aria-current={current === destination.id ? (current === "saved" ? "location" : "page") : undefined}
            aria-label={showCount ? `Saved (${savedCount})` : destination.label}
            className={styles.link}
            onNavigate={onHome && (destination.id === "home" || destination.id === "saved")
              ? () => setSavedSelected(destination.id === "saved")
              : undefined}
          >
            <Icon size={19} strokeWidth={1.85} aria-hidden="true" />
            <span className={shortLabel ? styles.fullLabel : undefined}>{destination.label}</span>
            {shortLabel && <span className={styles.shortLabel}>{shortLabel}</span>}
            {showCount && <span className={styles.count}>{savedCount}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
