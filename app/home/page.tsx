import type { Metadata } from "next";
import { HomeScreen } from "@/components/connect/home-screen";
import { MainAppDemoAccountControls } from "@/components/connect/main-app-demo";

export const metadata: Metadata = {
  title: "Welcome · ConnectPHL",
  description: "Explore education, opportunities, and activities in Philadelphia. Free to browse, with no account needed.",
};

export default function HomePage() {
  return <HomeScreen termsHref="/terms" accountControls={<MainAppDemoAccountControls />} />;
}
