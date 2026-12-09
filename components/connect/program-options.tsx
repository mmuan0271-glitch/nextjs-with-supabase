"use client";

import { useRef, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useMainAppDemo } from "./main-app-demo";
import { programSearch, type ProgramSearch, type ProgramMatch } from "@/lib/program-search";

export type ProgramOption = {
  id: string;
  searchText: string;
  interestCount: number;
  scheduleMatch: boolean | null;
  sampleSlots?: string[];
  card: ReactNode;
};

export function ProgramOptions({
  items, demo = false, controls = true, category = "education", initialSearch,
}: {
  items: ProgramOption[];
  demo?: boolean;
  controls?: boolean;
  category?: string;
  initialSearch?: ProgramSearch;
}) {
  const params = useSearchParams();
  const { query: search, match } = programSearch(
    controls ? (params === null ? initialSearch?.query : params.get("q")) : null,
    controls ? (params === null ? initialSearch?.match : params.get("match")) : null,
  );
  const { calendarDraft } = useMainAppDemo();
  const summary = useRef<HTMLParagraphElement>(null);
  const filtered = Boolean(search.trim()) || match !== "all";

  function updateFilters(query: string, nextMatch: ProgramMatch) {
    // Narrow the authorized listings already loaded and keep return links in sync.
    const url = new URL(window.location.href);
    const value = query.slice(0, 100);
    url.searchParams.set("category", category);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    if (nextMatch !== "all") url.searchParams.set("match", nextMatch);
    else url.searchParams.delete("match");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  const needle = search.trim().toLowerCase();
  const visible = items.map(item => ({
    ...item,
    scheduleMatch: demo && item.sampleSlots?.length && calendarDraft?.length
      ? item.sampleSlots.every(slot => calendarDraft.includes(slot))
      : item.scheduleMatch,
  })).filter(item => item.searchText.toLowerCase().includes(needle)
    && (match !== "interests" || item.interestCount > 0)
    && (match !== "schedule" || item.scheduleMatch === true))
    .sort((a, b) => b.interestCount - a.interestCount
      || Number(b.scheduleMatch === true) - Number(a.scheduleMatch === true));

  return (
    <section aria-label="Program options" className="my-5 grid min-w-0 grid-cols-1 gap-5">
      {controls && (
        <form method="get" action="/programs" role="search"
          className="grid min-w-0 grid-cols-1 gap-2 rounded-2xl border border-[#bfc8d1] bg-[#f8f8f1] p-3 sm:p-4"
          onSubmit={event => { event.preventDefault(); updateFilters(search, match); summary.current?.focus(); }}>
          <input type="hidden" name="category" value={category} />
          <label htmlFor="program-search" className="text-sm font-bold">Search programs</label>
          <div className="flex gap-2">
            <input id="program-search" className="min-w-0 flex-1 rounded-xl border border-[#9eb1b2] bg-white px-3 py-2 text-base"
              type="search" name="q" maxLength={100} value={search} onChange={event => updateFilters(event.target.value, match)} placeholder="Try tutoring or soccer" />
            <button type="submit" className="min-h-11 rounded-xl bg-[#073b47] px-4 text-sm font-bold text-white">Search</button>
          </div>
          <details open={match !== "all"}>
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold">Match filters{match !== "all" && " · 1 active"}</summary>
            <label className="grid max-w-xs gap-2 text-sm font-bold">Show programs
              <select className="min-h-11 min-w-0 rounded-xl border border-[#9eb1b2] bg-white p-2 text-base font-normal" name="match" value={match}
                onChange={event => updateFilters(search, programSearch("", event.target.value).match)}>
                <option value="all">All programs</option>
                <option value="interests">Matches my interests</option>
                <option value="schedule">Fits my availability</option>
              </select>
            </label>
          </details>
        </form>
      )}
      {controls && (
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p ref={summary} tabIndex={-1} role="status" className="text-sm">{visible.length} {visible.length === 1 ? "program" : "programs"}{filtered ? " found" : " available"}</p>
          {filtered && visible.length > 0 && (
            <button className="min-h-11 text-sm font-bold underline" type="button" onClick={() => updateFilters("", "all")}>Clear search and filters</button>
          )}
        </div>
      )}
      {!visible.length && (
        <div className="rounded-2xl border border-[#bfc8d1] p-5">
          <h3 className="font-bold">{filtered ? "No matching programs" : "No programs in this category yet"}</h3>
          <p className="mt-2 text-sm leading-6">{filtered ? "Try a different search or clear your filters." : "Try another category."}</p>
          {filtered && <button className="min-h-11 font-bold underline" type="button" onClick={() => updateFilters("", "all")}>Clear search and filters</button>}
        </div>
      )}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {visible.map(item => (
          <div className="min-w-0" key={item.id}>
            {(item.interestCount > 0 || item.scheduleMatch !== null) && (
              <p className="mb-2 text-xs font-bold text-[#24594e]">
                {item.interestCount > 0 ? `${item.interestCount} shared ${item.interestCount === 1 ? "interest" : "interests"}` : ""}
                {item.interestCount > 0 && item.scheduleMatch !== null && " · "}
                {item.scheduleMatch !== null && (item.scheduleMatch ? "Fits your availability" : "Outside your availability")}
              </p>
            )}
            {item.card}
          </div>
        ))}
      </div>
    </section>
  );
}
