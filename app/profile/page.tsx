import { Suspense } from "react";
import type { Metadata } from "next";
import { getDemoProfile } from "@/lib/demo-profile";
import { ProfileSetup } from "@/components/connect/profile-setup";
import { journeyReturn } from "@/lib/journey";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedProfile } from "@/components/connect/connected-mvp";
import {getDemoPreferences} from "@/lib/demo-preferences";
export const metadata: Metadata = { title: `Smart Profile · ConnectPHL${IS_MAIN_APP_TERMS_DEMO ? " preview" : ""}` };
type Query = Promise<{ [key: string]: string | string[] | undefined }>;
async function ProfileContent({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  if (!IS_MAIN_APP_TERMS_DEMO) return <ConnectedProfile returnTo={journeyReturn(query.next)} edit={query.edit === "1"} />;
  const profile = await getDemoProfile();
  const edit = query.edit === "1";
  return <ProfileSetup key={`${profile?.id ?? "guest"}:${edit}`} preferences={await getDemoPreferences()} initialProfile={profile} returnTo={journeyReturn(query.next)} startEditing={edit} />;
}
export default function ProfilePage({ searchParams }: { searchParams: Query }) { return <Suspense fallback={<p className="p-6">Loading your profile…</p>}><ProfileContent searchParams={searchParams} /></Suspense>; }
