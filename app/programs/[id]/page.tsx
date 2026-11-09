import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProgramDetail, ProgramFrame } from "@/components/connect/program-browser";
import { findVisibleProgram } from "@/lib/program-catalog";
import { getDemoEligibilityProfile } from "@/lib/demo-profile";

// Never put a restricted program name in metadata before eligibility is checked.
export const metadata: Metadata = {title: "Program details · ConnectPHL preview"};

async function VisibleProgramDetail({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const profile = await getDemoEligibilityProfile();
  const program = findVisibleProgram(id, profile);
  if (!program) notFound();
  return <ProgramDetail program={program} canReport={!!profile} />;
}

export default function ProgramDetailPage({params}: {params: Promise<{id: string}>}) {
  return <ProgramFrame title="Take a closer look."><Suspense fallback={<p role="status">Loading program details…</p>}><VisibleProgramDetail params={params} /></Suspense></ProgramFrame>;
}
