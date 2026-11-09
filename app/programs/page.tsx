import type { Metadata } from "next";
import { Suspense } from "react";
import { ProgramFrame, ProgramResults } from "@/components/connect/program-browser";
import { getVisiblePrograms, normalizeProgramCategory } from "@/lib/program-catalog";
import { getDemoEligibilityProfile } from "@/lib/demo-profile";

export const metadata: Metadata = {title: "Explore programs · ConnectPHL preview"};

type SearchParams = Promise<{[key: string]: string | string[] | undefined}>;

async function ProgramBrowser({searchParams}: {searchParams: SearchParams}) {
  const query = await searchParams;
  const category = normalizeProgramCategory(query.category);
  const profile = await getDemoEligibilityProfile();
  return <ProgramResults category={category} programs={getVisiblePrograms(category, profile)} profile={profile} />;
}

export default function ProgramsPage({searchParams}: {searchParams: SearchParams}) {
  return <ProgramFrame><Suspense fallback={<p role="status">Loading programs…</p>}><ProgramBrowser searchParams={searchParams} /></Suspense></ProgramFrame>;
}
