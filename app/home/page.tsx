import type { Metadata } from "next";
import { Suspense } from "react";
import { BookmarkProvider } from "@/components/connect/bookmarks";
import { StudentLobby } from "@/components/connect/lobby-screen";
import { loadHomeData } from "@/lib/homepage-data";
import { GuestHomeFallback } from "@/components/connect/guest-home-fallback";
import { publicDiscoveryRobots } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Welcome · ConnectPHL",
  description: "Explore education, opportunities, and activities in Philadelphia. Free to browse, with no account needed.",
  robots: publicDiscoveryRobots,
};

export default function HomePage() {
  return <Suspense fallback={<GuestHomeFallback />}><HomeLobby /></Suspense>;
}

async function HomeLobby() {
  const data = await loadHomeData();
  return <BookmarkProvider scope={data.bookmarkScope}><StudentLobby data={data} /></BookmarkProvider>;
}
