"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { accountHref } from "@/lib/auth/journey";
import type { JourneyCategory } from "@/lib/journey";
import styles from "./journey-guide.module.css";

export function JourneyGuide({ category }: { category: JourneyCategory }) {
  const path = usePathname();
  const query = useSearchParams();
  let step = 1;
  let title = "Get started";
  let hint = "Sign in, create an account, or continue as a guest. Browsing is free.";
  let href: string | undefined = "/home";
  let action = "Browse without signing in";
  let optional = false;

  if (path === "/home") {
    step = 1; title = "Welcome to ConnectPHL";
    hint = "Start with a category, or sign in to save a Smart Profile and join study groups. Browsing is free.";
    href = "#categories"; action = "Choose my category";
  } else if (path === "/programs" || path.startsWith("/programs/")) {
    step = 3; title = path === "/programs" ? "Explore programs" : "Review the program";
    hint = path === "/programs" ? "Switch tabs to explore, or open a program. Smart Profile and the calendar are optional." : "Check the cost, eligibility, and deadline before applying. You can return to the results at any time.";
    href = path === "/programs" ? "/home" : `/programs?category=${category}`;
    action = path === "/programs" ? "Change category" : "Back to results";
  } else if (path === "/profile") {
    step = 2; optional = true; title = "Set up your Smart Profile";
    hint = "1. Choose your details. 2. Read and accept the agreement. 3. Save, then continue where you left off.";
    action = "Skip profile and choose a category";
  } else if (path === "/planner") {
    step = 3; optional = true; title = "Plan your free time";
    hint = "1. Pick your free hours. 2. Choose a save option. 3. Continue exploring programs.";
    href = `/programs?category=${category}`; action = "Continue to programs";
  } else if (path.startsWith("/study-groups")) {
    step = 3; optional = true; title = path === "/study-groups/new" ? "Create your study group" : "Study together";
    hint = path === "/study-groups/new" ? "1. Add the subject and grades. 2. Set a meeting time and place. 3. Submit for moderator approval." : "Choose a group, check its requirements, then join. Your membership unlocks its meeting details.";
    href = path === "/study-groups" ? "/programs?category=education" : "/study-groups";
    action = path === "/study-groups" ? "Back to Education" : "Browse other study groups";
  } else if (path === "/terms") {
    step = 2; optional = true; title = "Read the agreement";
    hint = "Reading this page does not accept the agreement. Return to your form and use its acceptance checkbox.";
    href = query.get("from") === "signup" ? accountHref("sign-up", query.get("next") ?? undefined) : "/profile";
    action = "Return to the form";
  } else if (path === "/moderation") {
    step = 3; optional = true; title = "Review the community";
    hint = "Review reports and groups, choose an action, and check the saved status.";
    href = "/study-groups"; action = "Return to study groups";
  } else if (path.startsWith("/auth/")) {
    optional = true;
    title = path === "/auth/login" ? "Sign in" : path === "/auth/sign-up" ? "Create an account" : "Account help";
    hint = "Sign in or create an account to save your profile and join study groups. You can always return to the welcome lobby and browse as a guest.";
    action = "Back to welcome";
    if (path === "/auth/sign-up-success") { title = "Finish account setup"; hint = "Follow the account instructions below. You can browse categories while you finish setup."; }
    else if (!["/auth/login", "/auth/sign-up"].includes(path)) hint = "Follow the recovery instructions below, or return to browsing whenever you need to.";
  } else return null;

  return <aside className={styles.guide} aria-label="Your next step">
    {!optional && <ol className={styles.steps} aria-label="Getting started">
      {["Welcome", "Choose a category", "Explore programs"].map((label, index) => <li key={label} aria-current={index + 1 === step ? "step" : undefined} data-complete={index + 1 < step}>
        <span className={styles.number} aria-hidden="true">{index + 1 < step ? <Check size={13} /> : index + 1}</span><span>{label}</span>
      </li>)}
    </ol>}
    <div className={styles.next}><div><p className={styles.heading}>{optional ? "Optional · " : `Step ${step} of 3 · `}{title}</p><p className={styles.hint}>{hint}</p></div>
      {href && <Link href={href}>{action}<ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
  </aside>;
}
