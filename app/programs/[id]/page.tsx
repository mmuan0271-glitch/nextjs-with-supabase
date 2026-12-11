import { BookmarkProvider } from "@/components/connect/bookmarks";
import { programBookmarkScope } from "@/lib/bookmark-scope";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProgramDetail, ProgramFrame } from "@/components/connect/program-browser";
import { findPublicResource, findVisibleProgram } from "@/lib/program-catalog";
import { getDemoEligibilityProfile } from "@/lib/demo-profile";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedPrograms } from "@/components/connect/connected-mvp";

// Never put a restricted program name in metadata before eligibility is checked.
export const metadata: Metadata = {title: `Program details · ConnectPHL${IS_MAIN_APP_TERMS_DEMO ? " preview" : ""}`};

async function VisibleProgramDetailContent({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  if (!IS_MAIN_APP_TERMS_DEMO) {
    const resource = findPublicResource(id);
    if (resource) return <ProgramFrame title={false}><ProgramDetail program={resource} /></ProgramFrame>;
    return <ConnectedPrograms category="education" id={id} />;
  }
  const profile = await getDemoEligibilityProfile();
  const program = findVisibleProgram(id, profile);
  if (!program) notFound();
  return <ProgramDetail program={program} canReport={!!profile} />;
}

async function VisibleProgramDetail(props: { params: Promise<{id: string}> }) {
  const scope = await programBookmarkScope();
  return <BookmarkProvider scope={scope}><VisibleProgramDetailContent {...props} /></BookmarkProvider>;
}

export default function ProgramDetailPage({params}: {params: Promise<{id: string}>}) {
  if (!IS_MAIN_APP_TERMS_DEMO) return <Suspense fallback={<p className="p-6" role="status">Loading program details…</p>}><VisibleProgramDetail params={params} /></Suspense>;
  return <ProgramFrame title={false}><Suspense fallback={<p role="status">Loading program details…</p>}><VisibleProgramDetail params={params} /></Suspense></ProgramFrame>;
}
