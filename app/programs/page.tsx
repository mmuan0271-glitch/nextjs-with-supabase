import type { Metadata } from "next";
import { Suspense } from "react";
import { ProgramFrame, ProgramResults } from "@/components/connect/program-browser";
import { getVisiblePrograms, normalizeProgramCategory } from "@/lib/program-catalog";
import { getDemoEligibilityProfile } from "@/lib/demo-profile";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedPrograms } from "@/components/connect/connected-mvp";
import {getDemoPreferences} from "@/lib/demo-preferences";

export const metadata: Metadata = {title: `Explore programs · ConnectPHL${IS_MAIN_APP_TERMS_DEMO ? " preview" : ""}`};

type SearchParams = Promise<{[key: string]: string | string[] | undefined}>;

async function ProgramBrowser({searchParams}: {searchParams: SearchParams}) {
  const query = await searchParams;
  const category = normalizeProgramCategory(query.category);
  if (!IS_MAIN_APP_TERMS_DEMO) return <ConnectedPrograms category={category} />;
  const profile = await getDemoEligibilityProfile(),preferences=await getDemoPreferences();
  const eligibility=profile?{...profile,gpa:preferences.gpa}:undefined;
  return <ProgramResults category={category} programs={getVisiblePrograms(category, eligibility,preferences)} profile={eligibility} />;
}

export default function ProgramsPage({searchParams}: {searchParams: SearchParams}) {
  if (!IS_MAIN_APP_TERMS_DEMO) return <Suspense fallback={<p className="p-6" role="status">Loading programs…</p>}><ProgramBrowser searchParams={searchParams} /></Suspense>;
  return <ProgramFrame><Suspense fallback={<p role="status">Loading programs…</p>}><ProgramBrowser searchParams={searchParams} /></Suspense></ProgramFrame>;
}
