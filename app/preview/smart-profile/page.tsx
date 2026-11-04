import type { Metadata } from "next";
import { SmartProfileDemo } from "@/components/connect/smart-profile-demo";

export const metadata: Metadata = {
  title: "Smart Profile agreement demo · ConnectPHL",
  robots: { index: false, follow: false },
};

export default function SmartProfilePreview() {
  return <SmartProfileDemo />;
}
