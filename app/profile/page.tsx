import { Suspense } from "react";
import type { Metadata } from "next";
import { getDemoProfile } from "@/lib/demo-profile";
import { ProfileSetup } from "@/components/connect/profile-setup";
export const metadata: Metadata = { title: "Smart Profile · ConnectPHL preview" };
async function ProfileContent() {
  const profile = await getDemoProfile();
  return <ProfileSetup key={profile?.id ?? "guest"} initialProfile={profile} />;
}
export default function ProfilePage() { return <Suspense fallback={<p className="p-6">Loading your sample profile…</p>}><ProfileContent /></Suspense>; }
