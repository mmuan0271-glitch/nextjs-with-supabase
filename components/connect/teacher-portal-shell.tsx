import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./teacher-portal.module.css";

export function TeacherPortalShell({ children, backHref = "/auth/login", backLabel = "Account options" }: {
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return <div className={`entry-shell ${styles.page}`}>
    <a href="#teacher-main" className="sr-only focus:not-sr-only">Skip to content</a>
    <header className={styles.header}><div className={styles.frame}>
      <Link className={styles.brand} href="/home">ConnectPHL</Link>
      <Link className={styles.link} href={backHref}><ArrowLeft size={17} aria-hidden="true" />{backLabel}</Link>
    </div></header>
    <main id="teacher-main" tabIndex={-1} className={`${styles.frame} ${styles.main}`}>{children}</main>
  </div>;
}
