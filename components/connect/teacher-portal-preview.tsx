"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

export function TeacherPortalPreview({ children }: { children: ReactNode }) {
  const [approved, setApproved] = useState(false);
  if (approved) return <>
    <p className="auth-demo-note">Approved teacher example · Preview only</p>
    {children}
    <button className="auth-link mt-4 inline-flex min-h-11 items-center" type="button" onClick={() => setApproved(false)}>Exit teacher example</button>
  </>;

  return <div className="auth-form">
    <h1 className="auth-heading">Teacher access</h1>
    <p className="auth-intro">Teacher accounts require school or administrator approval and email verification.</p>
    <p className="auth-demo-note">Try the portal with an approved sample account.</p>
    <button type="button" className="auth-primary" onClick={() => setApproved(true)}>Preview approved teacher</button>
    <p className="auth-guest"><Link className="auth-guest-link" href="/home">Browse programs as a guest</Link></p>
  </div>;
}
