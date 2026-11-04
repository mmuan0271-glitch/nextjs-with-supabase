import type { Metadata } from "next";
import { MainAppDemoPlanner } from "@/components/connect/main-app-demo";

export const metadata: Metadata = {
  title: "Plan your week · ConnectPHL",
  description: "Choose the times you are free for education, opportunities, and activities in Philadelphia.",
};

export default function PlannerPage() {
  return <MainAppDemoPlanner />;
}
