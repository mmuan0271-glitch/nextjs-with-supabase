import type { Metadata } from "next";
import { Suspense } from "react";
import { getDemoProfile } from "@/lib/demo-profile";
import { HomeScreen } from "@/components/connect/home-screen";
import { MainAppDemoAccountControls } from "@/components/connect/main-app-demo";
import { AccountControls } from "@/components/connect/account-controls";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";

export const metadata: Metadata = {
  title: "Welcome · ConnectPHL",
  description: "Explore education, opportunities, and activities in Philadelphia. Free to browse, with no account needed.",
};

export default function HomePage() {
  return <HomeScreen termsHref="/terms" accountControls={<Suspense fallback={<p className="p-4 text-sm">Loading sample account…</p>}><HomeAccount /></Suspense>} />;
}

async function HomeAccount() {
  return IS_MAIN_APP_TERMS_DEMO ? <MainAppDemoAccountControls profileActive={!!(await getDemoProfile())} /> : <AccountControls />;
}
