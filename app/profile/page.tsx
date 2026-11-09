import { Suspense } from "react";
import type { Metadata } from "next";
import { getDemoProfile } from "@/lib/demo-profile";
import { ProfileSetup } from "@/components/connect/profile-setup";
import { journeyReturn } from "@/lib/journey";
export const metadata: Metadata = { title: "Smart Profile · ConnectPHL preview" };
type Query = Promise<{ [key: string]: string | string[] | undefined }>;
async function ProfileContent({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  const profile = await getDemoProfile();
  const edit = query.edit === "1";
  return <ProfileSetup key={`${profile?.id ?? "guest"}:${edit}`} initialProfile={profile} returnTo={journeyReturn(query.next)} startEditing={edit} />;
}
export default function ProfilePage({ searchParams }: { searchParams: Query }) { return <Suspense fallback={<p className="p-6">Loading your sample profile…</p>}><ProfileContent searchParams={searchParams} /></Suspense>; }
