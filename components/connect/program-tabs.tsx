"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import type { ProgramCategory } from "@/lib/program-catalog";
import styles from "./program-browser.module.css";

const tabs: {id: ProgramCategory; label: string}[] = [
  {id: "education", label: "Education"},
  {id: "opportunities", label: "Opportunities"},
  {id: "activities", label: "Activities"},
];

export function ProgramTabs({category}: {category: ProgramCategory}) {
  const router = useRouter();
  const [focused, setFocused] = useState(tabs.findIndex(tab => tab.id === category));
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  function keyDown(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    let next: number;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else if (event.key === " ") {
      event.preventDefault();
      router.push(`/programs?category=${tabs[index].id}`);
      return;
    } else return;
    event.preventDefault(); setFocused(next); refs.current[next]?.focus();
  }
  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Program categories" aria-describedby="category-keyboard-help">
        {tabs.map((tab, index) => <Link key={tab.id} href={`/programs?category=${tab.id}`}
          role="tab" id={`category-${tab.id}`} aria-selected={tab.id === category}
          aria-controls="program-results" tabIndex={focused === index ? 0 : -1}
          ref={node => { refs.current[index] = node; }} onFocus={() => setFocused(index)}
          onKeyDown={event => keyDown(event, index)} className={styles.tab}>
          {tab.label}
        </Link>)}
      </div>
      <p id="category-keyboard-help" className="sr-only">Use arrow keys to move between tabs, then press Enter to select.</p>
    </>
  );
}
