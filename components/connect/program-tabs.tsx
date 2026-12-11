"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import styles from "./program-browser.module.css";
import { programSearch, programSearchHref, type BrowseCategory } from "@/lib/program-search";

const tabs: {id: BrowseCategory; label: string}[] = [
  {id: "all", label: "All"},
  {id: "education", label: "Education"},
  {id: "opportunities", label: "Opportunities"},
  {id: "activities", label: "Activities"},
];

export function ProgramTabs({category}: {category: BrowseCategory}) {
  const router = useRouter();
  const query = useSearchParams();
  const search = programSearch(query.get("q"), query.get("match"), query.get("filters"));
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
      router.push(programSearchHref(tabs[index].id, search));
      return;
    } else return;
    event.preventDefault(); setFocused(next); refs.current[next]?.focus();
  }
  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Program categories" aria-describedby="category-keyboard-help">
        {tabs.map((tab, index) => <Link key={tab.id} href={programSearchHref(tab.id, search)}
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
