import { BookmarkProvider } from "@/components/connect/bookmarks";
import { programBookmarkScope } from "@/lib/bookmark-scope";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProgramFrame, ProgramResults } from "@/components/connect/program-browser";
import { getVisiblePrograms, normalizeProgramCategory, PROGRAM_CATEGORIES } from "@/lib/program-catalog";
import { getDemoEligibilityProfile } from "@/lib/demo-profile";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedPrograms } from "@/components/connect/connected-mvp";
import {getDemoPreferences} from "@/lib/demo-preferences";
import { programSearch } from "@/lib/program-search";
import { publicDiscoveryRobots } from "@/lib/site-metadata";

export const metadata: Metadata = {title: `Explore programs · ConnectPHL${IS_MAIN_APP_TERMS_DEMO ? " preview" : ""}`, robots: publicDiscoveryRobots};

type SearchParams = Promise<{[key: string]: string | string[] | undefined}>;

async function ProgramBrowserContent({searchParams}: {searchParams: SearchParams}) {
  const query = await searchParams;
  const category = (query.category === "all" || query.category === undefined) ? "all" : normalizeProgramCategory(query.category);
  const search = programSearch(query.q, query.match, query.filters);
  if (!IS_MAIN_APP_TERMS_DEMO) return <ConnectedPrograms category={category} search={search} />;
  const profile = await getDemoEligibilityProfile(),preferences=await getDemoPreferences();
  const eligibility=profile?{...profile,gpa:preferences.gpa}:undefined;
  const programs = category === "all" ? PROGRAM_CATEGORIES.flatMap(item => getVisiblePrograms(item.id, eligibility, preferences)) : getVisiblePrograms(category, eligibility, preferences);
  return <ProgramResults category={category} programs={programs} profile={eligibility} search={search} />;
}

async function ProgramBrowser(props: { searchParams: SearchParams }) {
  const scope = await programBookmarkScope();
  return <BookmarkProvider scope={scope}><ProgramBrowserContent {...props} /></BookmarkProvider>;
}

export default function ProgramsPage({searchParams}: {searchParams: SearchParams}) {
  if (!IS_MAIN_APP_TERMS_DEMO) return <Suspense fallback={<p className="p-6" role="status">Loading programs…</p>}><ProgramBrowser searchParams={searchParams} /></Suspense>;
  return <ProgramFrame><Suspense fallback={<p role="status">Loading programs…</p>}><ProgramBrowser searchParams={searchParams} /></Suspense></ProgramFrame>;
}
