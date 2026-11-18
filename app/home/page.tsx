import type { Metadata } from "next";
import { Suspense } from "react";
import { StudentLobby } from "@/components/connect/lobby-screen";
import { loadHomeData } from "@/lib/homepage-data";
import { GuestHomeFallback } from "@/components/connect/guest-home-fallback";

export const metadata: Metadata = {
  title: "Welcome · ConnectPHL",
  description: "Explore education, opportunities, and activities in Philadelphia. Free to browse, with no account needed.",
};

export default function HomePage() {
  return <>
    <noscript><style>{"[data-student-stream] { display: none; }"}</style><GuestHomeFallback /></noscript>
    <div data-student-stream><Suspense fallback={<p className="min-h-screen bg-[#f7f5e6] p-8 text-[#003c4e]" role="status">Opening ConnectPHL…</p>}><HomeLobby /></Suspense></div>
  </>;
}

async function HomeLobby() {
  return <StudentLobby data={await loadHomeData()} />;
}
