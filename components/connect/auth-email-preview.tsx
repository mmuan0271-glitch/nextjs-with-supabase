"use client";

import Link from "next/link";
import { useState } from "react";
import { AUTH_EMAILS, authEmailPreview, type AuthEmailId } from "@/lib/auth/email-templates";

export function AuthEmailPreview() {
  const [id, setId] = useState<AuthEmailId>("confirmation");
  const selected = AUTH_EMAILS.find(email => email.id === id)!;
  return <main className="mx-auto max-w-6xl px-5 py-12 text-[#023040]">
    <Link href="/auth/sign-up" className="underline">Back to signup preview</Link>
    <h1 className="mt-5 text-3xl font-bold">Emails from ConnectPHL</h1>
    <p className="my-4 max-w-3xl leading-7">Preview the branding students will see. These samples do not send an email. Supabase supplies each real secure link or code; the sample button stays inside this preview.</p>
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <nav className="flex flex-col gap-2" aria-label="Email templates">{AUTH_EMAILS.map(email => <button key={email.id} type="button" aria-pressed={id === email.id} onClick={() => setId(email.id)} className={`rounded-xl border px-4 py-3 text-left text-sm ${id === email.id ? "border-[#023040] bg-[#023040] text-white" : "border-[#bdc7d1] bg-white"}`}>{email.label}</button>)}</nav>
      <section className="min-w-0 rounded-3xl border border-[#bdc7d1] bg-white p-4" aria-label="Selected email">
        <p className="mb-4 break-words text-sm"><strong>Subject:</strong> {selected.subject}</p>
        <iframe title={`${selected.label} email preview`} srcDoc={authEmailPreview(id)} sandbox="" referrerPolicy="no-referrer" className="h-[820px] w-full rounded-2xl border-0 bg-[#f3f4f5]" />
      </section>
    </div>
    <p className="mt-6 text-sm leading-6">The sender currently uses Supabase’s shared email service. A ConnectPHL-owned sending address requires a verified domain and SMTP setup. A template change alone cannot verify a sender’s identity.</p>
  </main>;
}
