import "server-only";

import { createHash } from "node:crypto";
import { getDemoProfile, getDemoEligibilityProfile } from "./demo-profile";
import { IS_MAIN_APP_TERMS_DEMO } from "./main-app-demo";
import { browsePrograms, type ProgramRecord } from "./mvp/repository";
import { getVisiblePrograms, type ProgramCategory } from "./program-catalog";
import { createClient } from "./supabase/server";

export type HomeListing = {
  id: string;
  category: ProgramCategory;
  title: string;
  summary: string;
  location: string;
  cost: string;
  warning: string | null;
  sample: boolean;
  href: string;
};
export type HomeData = {
  signedIn: boolean;
  bookmarkScope: string;
  listings: HomeListing[];
  notice?: string;
};
const categories: ProgramCategory[] = ["education", "opportunities", "activities"];

function connectedListing(program: ProgramRecord): HomeListing {
  const amount = program.cost_kind === "free" ? "Free" : program.cost_amount == null
    ? "Check current cost" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(program.cost_amount);
  return {
    id: program.program_id,
    category: program.category_id,
    title: program.title,
    summary: program.summary,
    location: [program.delivery_mode.replaceAll("_", " "), program.venue_name, program.venue_zip_code].filter(Boolean).join(" · "),
    cost: `${amount} · ${program.cost_details}`,
    warning: program.residency_warning,
    sample: false,
    href: `/programs/${program.program_id}`,
  };
}

/** Serialize only the same authorized listings as the existing discovery flow. */
export async function loadHomeData(): Promise<HomeData> {
  if (IS_MAIN_APP_TERMS_DEMO) {
    const [persona, profile] = await Promise.all([getDemoProfile(), getDemoEligibilityProfile()]);
    return {
      signedIn: !!persona,
      bookmarkScope: `demo:${persona?.id ?? "guest"}`,
      listings: categories.flatMap(category => getVisiblePrograms(category, profile).map(program => ({
        id: program.id, category: program.category, title: program.title,
        summary: program.summary, location: program.location, cost: program.cost,
        warning: program.residencyWarning, sample: true, href: `/programs/${program.id}`,
      }))),
    };
  }
  let signedIn = false;
  let bookmarkScope = "connected:guest";
  try {
    const client = await createClient();
    const { data, error } = await client.auth.getUser();
    if (!error && data.user) {
      signedIn = true;
      // Scope tab-only bookmarks without sending an Auth UUID, email, profile,
      // or token to the browser. This namespace grants no authority.
      bookmarkScope = `connected:${createHash("sha256").update(`connectphl-bookmarks:${data.user.id}`).digest("hex")}`;
    }
    // Use the request's existing Auth/RLS context, never a service-role client.
    const programs = await browsePrograms(client);
    return { signedIn, bookmarkScope, listings: programs.map(connectedListing) };
  } catch {
    return { signedIn, bookmarkScope, listings: [], notice: "Program listings are temporarily unavailable. Please try browsing again shortly." };
  }
}
