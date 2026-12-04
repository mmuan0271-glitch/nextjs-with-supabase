import { AuthEmailPreview } from "@/components/connect/auth-email-preview";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { notFound } from "next/navigation";

export const metadata = { title: "Account emails preview · ConnectPHL" };

export default function Page() { if (!IS_MAIN_APP_TERMS_DEMO) notFound(); return <AuthEmailPreview />; }
