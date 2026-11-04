import { HomeScreen } from "@/components/connect/home-screen";
import { MainAppDemoAccountControls } from "@/components/connect/main-app-demo";

export default function HomePage() {
  return <HomeScreen termsHref="/terms" accountControls={<MainAppDemoAccountControls />} />;
}
