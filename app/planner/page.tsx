import type { Metadata } from "next";
import { MainAppDemoPlanner } from "@/components/connect/main-app-demo";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ConnectedPlanner } from "@/components/connect/connected-mvp";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Plan your week · ConnectPHL",
  description: "Choose the times you are free for education, opportunities, and activities in Philadelphia.",
};

export default function PlannerPage() {
  if (!IS_MAIN_APP_TERMS_DEMO) return <Suspense fallback={<p className="p-6" role="status">Loading your week…</p>}><ConnectedPlanner /></Suspense>;
  return <MainAppDemoPlanner />;
}
