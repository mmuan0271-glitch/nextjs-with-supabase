"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookmark, CalendarDays, Compass, Ellipsis, FileText, House, UserRound, UsersRound } from "lucide-react";
import styles from "./student-navigation.module.css";

const primary = [
  { id: "home", label: "Home", href: "/home", icon: House },
  { id: "explore", label: "Browse", href: "/programs?category=all", icon: Compass },
  { id: "saved", label: "Saved", href: "/home#saved", icon: Bookmark },
] as const;

const tools = [
  { id: "week", label: "My week", href: "/planner", icon: CalendarDays },
  { id: "groups", label: "Study groups", href: "/study-groups", icon: UsersRound },
  { id: "profile", label: "Smart Profile", href: "/profile", icon: UserRound },
  { id: "terms", label: "Terms & Privacy", href: "/terms", icon: FileText },
] as const;

export type StudentDestination = (typeof primary | typeof tools)[number]["id"];

export function StudentNavigation({
  active = "home",
  className,
  exploreHref,
  profileHref = "/profile",
  savedCount = 0,
  accountAction,
}: {
  active?: StudentDestination | null;
  className?: string;
  exploreHref?: string;
  profileHref?: string;
  savedCount?: number;
  accountAction?: ReactNode;
}) {
  const more = useRef<HTMLDetailsElement>(null);
  const [savedSelected, setSavedSelected] = useState(false);
  const onHome = active === "home";

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (more.current?.open && !more.current.contains(event.target as Node)) more.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  useEffect(() => {
    if (!onHome) return;
    const update = () => setSavedSelected(window.location.hash === "#saved");
    update();
    // If Home streams in after fragment navigation, scroll once Saved exists.
    const savedFrame = window.location.hash === "#saved"
      ? window.requestAnimationFrame(() => document.getElementById("saved")?.scrollIntoView({ block: "start" }))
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

  function closeMore() {
    if (more.current) more.current.open = false;
  }

  return (
    <nav className={className ? `${styles.nav} ${className}` : styles.nav} aria-label="Main navigation">
      {primary.map(({ id, label, href, icon: Icon }) => (
        <Link
          key={id}
          href={id === "explore" ? exploreHref ?? href : href}
          aria-current={current === id ? (id === "saved" ? "location" : "page") : undefined}
          aria-label={id === "saved" && savedCount > 0 ? `Saved (${savedCount})` : undefined}
          className={styles.link}
          onNavigate={() => {
            closeMore();
            if (onHome && (id === "home" || id === "saved")) setSavedSelected(id === "saved");
          }}
        >
          <Icon size={19} strokeWidth={1.85} aria-hidden="true" />
          <span>{label}</span>
          {id === "saved" && savedCount > 0 && <span className={styles.count} aria-hidden="true">{savedCount}</span>}
        </Link>
      ))}
      <details
        ref={more}
        className={styles.more}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMore();
        }}
        onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          closeMore();
          event.currentTarget.querySelector("summary")?.focus();
        }}
      >
        <summary className={styles.link} data-active={tools.some(tool => tool.id === current) || undefined}>
          <Ellipsis size={19} aria-hidden="true" /><span>More</span>
        </summary>
        <div className={styles.menu}>
          {tools.map(({ id, label, href, icon: Icon }) => (
            <Link key={id} href={id === "profile" ? profileHref : href} aria-current={id === current ? "page" : undefined} onNavigate={closeMore}>
              <Icon size={18} aria-hidden="true" />{label}
            </Link>
          ))}
          {accountAction && <div className={styles.account}>{accountAction}</div>}
        </div>
      </details>
    </nav>
  );
}
