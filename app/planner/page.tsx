import type { Metadata } from "next";
import { AvailabilityPlanner } from "@/components/connect/availability-planner";

export const metadata: Metadata = {
  title: "Plan your week · ConnectPHL",
  description: "Choose the times you are free for education, opportunities, and activities in Philadelphia.",
};

export default function PlannerPage() {
  return <AvailabilityPlanner />;
}
