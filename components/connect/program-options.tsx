"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useMainAppDemo } from "./main-app-demo";
import { matchesProgram, programSearch, programSearchHref, QUICK_FILTERS, type ProgramFilter, type ProgramSearch, type ProgramMatch } from "@/lib/program-search";
import { fitProgramTimes, type ProgramTime } from "@/lib/program-times";
import { AVAILABILITY_STORAGE_KEY, readSavedAvailability } from "@/lib/availability";
import { useJourney } from "./journey-navigation";

export type ProgramOption = {
  id: string;
  searchText: string;
  interestCount: number;
  scheduleMatch: boolean | null;
  tags: ProgramFilter[];
  times?: ProgramTime[];
  sampleSlots?: string[];
  card: ReactNode;
};

export function ProgramOptions({
  items, demo = false, controls = true, devicePlan = false, category = "education", initialSearch,
}: {
  items: ProgramOption[];
  demo?: boolean;
  controls?: boolean;
  devicePlan?: boolean;
  category?: string;
  initialSearch?: ProgramSearch;
}) {
  const params = useSearchParams();
  const query = programSearch(
    controls ? (params === null ? initialSearch?.query : params.get("q")) : null,
    controls ? (params === null ? initialSearch?.match : params.get("match")) : null,
    controls ? (params === null ? initialSearch?.filters?.join(",") : params.get("filters")) : null,
  );
  const { query: search, match, filters = [] } = query;
  const { calendarDraft } = useMainAppDemo();
  const { deviceSlots } = useJourney();
  const [rememberedPlan, setRememberedPlan] = useState<string[] | null>(null);
  const useDevicePlan = demo || devicePlan;
  const plan = (demo ? calendarDraft : deviceSlots) ?? rememberedPlan;
  useEffect(() => {
    if (!useDevicePlan || match !== "schedule") return;
    try { setRememberedPlan(readSavedAvailability(localStorage.getItem(AVAILABILITY_STORAGE_KEY) ?? "")); }
    catch { setRememberedPlan(null); }
  }, [useDevicePlan, match]);

  const summary = useRef<HTMLParagraphElement>(null);
  const filtered = Boolean(search.trim()) || match !== "all" || filters.length > 0;

  function updateFilters(value: string, nextMatch: ProgramMatch, nextFilters: ProgramFilter[] = filters) {
    // The query contains only browsing filters, never a student's plan or profile.
    const href = programSearchHref(category, { query: value.slice(0, 100), match: nextMatch, filters: nextFilters });
    window.history.replaceState(null, "", href + window.location.hash);
  }

  function clearFilters() { updateFilters("", "all", []); }

  const candidates = items.map(item => ({
    ...item,
    scheduleMatch: useDevicePlan && plan
      ? (demo && item.sampleSlots?.length
        ? (plan.length ? item.sampleSlots.every(slot => plan.includes(slot)) : null)
        : fitProgramTimes(item.times ?? [], plan))
      : item.scheduleMatch,
  })).filter(item => matchesProgram(item.searchText, item.tags, query));
  const visible = candidates.filter(item => (match !== "interests" || item.interestCount > 0)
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
          {filters.length > 0 && <input type="hidden" name="filters" value={filters.join(",")} />}
          <label htmlFor="program-search" className="text-sm font-bold">Search programs</label>
          <div className="flex gap-2">
            <input id="program-search" className="min-w-0 flex-1 rounded-xl border border-[#9eb1b2] bg-white px-3 py-2 text-base"
              type="search" name="q" maxLength={100} value={search} onChange={event => updateFilters(event.target.value, match)} placeholder="Try tutoring or music" />
            <button type="submit" className="min-h-11 rounded-xl bg-[#073b47] px-4 text-sm font-bold text-white">Search</button>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick filters">
            {QUICK_FILTERS.map(({id, label}) => <button key={id} type="button" aria-pressed={filters.includes(id)}
              onClick={() => updateFilters(search, match, filters.includes(id) ? filters.filter(filter => filter !== id) : [...filters, id])}
              className="min-h-11 rounded-full border border-[#9eb1b2] bg-white px-3 text-sm font-bold aria-pressed:border-[#073b47] aria-pressed:bg-[#dcece7]">
              {label}
            </button>)}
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
            <button className="min-h-11 text-sm font-bold underline" type="button" onClick={clearFilters}>Clear search and filters</button>
          )}
        </div>
      )}
      {!visible.length && (
        <div className="rounded-2xl border border-[#bfc8d1] p-5">
          <h3 className="font-bold">{filtered ? "No matching programs" : "No programs in this category yet"}</h3>
          <p className="mt-2 text-sm leading-6">{match === "schedule"
            ? useDevicePlan && !plan?.length
              ? "Choose your free hours in My week to find schedule matches."
              : "Only programs with published meeting times can be matched. Check your hours or browse all programs."
            : filtered ? "Try a shorter search or clear your filters." : "Try another category."}</p>
          <div className="flex flex-wrap items-center gap-x-4">
            {match === "schedule" && <Link className="inline-flex min-h-11 items-center font-bold underline" href="/planner">Open My week</Link>}
            {filtered && <button className="min-h-11 font-bold underline" type="button" onClick={clearFilters}>Clear search and filters</button>}
          </div>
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
