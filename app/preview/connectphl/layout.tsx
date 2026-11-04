import type { Metadata } from "next";
import { CombinedDemoProvider } from "@/components/connect/combined-demo";

export const metadata: Metadata = {
  title: "ConnectPHL calendar & agreement demo",
  robots: { index: false, follow: false },
};

export default function CombinedDemoLayout({ children }: { children: React.ReactNode }) {
  return <CombinedDemoProvider>{children}</CombinedDemoProvider>;
}
