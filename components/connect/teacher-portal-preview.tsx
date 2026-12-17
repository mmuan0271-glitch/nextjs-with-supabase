"use client";

import { useState, type ReactNode } from "react";
import { TeacherPortalSignIn } from "./teacher-portal-sign-in";
import styles from "./teacher-portal.module.css";

export function TeacherPortalPreview({ children }: { children: ReactNode }) {
  const [verified, setVerified] = useState(false);

  return verified ? <>
    <p className={styles.status}>Approved sample teacher</p>
    {children}
    <button className={styles.link} type="button" onClick={() => setVerified(false)}>Exit teacher example</button>
  </> : <TeacherPortalSignIn onPreviewSuccess={() => setVerified(true)} />;
}
