"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { accountHref } from "@/lib/auth/journey";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import styles from "./journey-guide.module.css";

export function JourneyGuide() {
  const path = usePathname();
  const query = useSearchParams();

  // The demo agreement already provides a return link. The connected page
  // needs a route back when the agreement was opened during account setup.
  if (path !== "/terms" || IS_MAIN_APP_TERMS_DEMO || query.get("from") !== "signup") return null;

  return (
    <nav className={styles.guide} aria-label="Account setup">
      <Link href={accountHref("sign-up", query.get("next") ?? undefined)}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Create Account
      </Link>
    </nav>
  );
}
