"use client";

import Link from "next/link";
import { GraduationCap, School } from "lucide-react";
import type { MouseEvent } from "react";
import { AuthDialog } from "./auth-dialog";
import styles from "./auth-dialog.module.css";

export function AccountTypeChooser({ studentHref, className, label = "Create account" }: {
  studentHref: string;
  className: string;
  label?: string;
}) {
  function closeChooser(event: MouseEvent<HTMLAnchorElement>) {
    event.currentTarget.closest("dialog")?.close();
  }

  return <AuthDialog title="Choose an account type" trigger={label} triggerClassName={className}>
    <div className={styles.choices}>
      <Link href={studentHref} aria-label="Student account" onClick={closeChooser}>
        <GraduationCap size={24} aria-hidden="true" />
        <span><strong>Student account</strong><small>Find programs and set up your Smart Profile.</small></span>
      </Link>
      <Link href="/teacher" aria-label="Teacher account" onClick={closeChooser}>
        <School size={22} aria-hidden="true" />
        <span><strong>Teacher account</strong><small>Open the teacher portal. School or administrator approval is required.</small></span>
      </Link>
    </div>
  </AuthDialog>;
}
