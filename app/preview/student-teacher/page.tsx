import type { Metadata } from "next";
import { AccountPreview } from "@/components/connect/account-preview";

export const metadata: Metadata = {
  title: "Student & teacher sign-in preview · ConnectPHL",
  robots: { index: false, follow: false },
};

export default function StudentTeacherPreviewPage() {
  return <AccountPreview />;
}
