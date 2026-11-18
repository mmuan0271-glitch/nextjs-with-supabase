import "server-only";

import { createHash } from "node:crypto";
import { getDemoProfile, getDemoEligibilityProfile } from "./demo-profile";
import { getDemoPreferences } from "./demo-preferences";
import { IS_MAIN_APP_TERMS_DEMO } from "./main-app-demo";
import { browsePrograms, type ProgramRecord } from "./mvp/repository";
import { getVisiblePrograms, type ProgramCategory } from "./program-catalog";
import { STUDY_RESOURCES } from "./study-resources";
import { createClient } from "./supabase/server";

export type HomeListing = {
  id: string;
  category: "education" | "opportunities" | "activities";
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

function publicResources(programs: ProgramRecord[] = []): HomeListing[] {
  return STUDY_RESOURCES.filter(resource => !programs.some(program => program.application_url === resource.url))
    .map(resource => ({
      id: resource.id,
      category: resource.category,
      title: resource.title,
      summary: resource.summary,
      location: `Online · ${resource.provider}`,
      cost: "Check the provider’s current access requirements and any fees.",
      warning: null,
      sample: false,
      // Public resources are provider links, not enrollment records. Connected
      // detail pages accept UUIDs, so resource IDs must not link to those pages.
      href: resource.url,
    }));
}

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

/** Homepage cards contain only the same server-authorized records as discovery. */
export async function loadHomeData(): Promise<HomeData> {
  if (IS_MAIN_APP_TERMS_DEMO) {
    const [persona, profile, preferences] = await Promise.all([
      getDemoProfile(), getDemoEligibilityProfile(), getDemoPreferences(),
    ]);
    const eligibility = profile ? { ...profile, gpa: preferences.gpa } : undefined;
    return {
      signedIn: !!persona,
      // Fixture scopes have no authority over real users or database access.
      bookmarkScope: `demo:${persona?.id ?? "guest"}`,
      listings: categories.flatMap(category => getVisiblePrograms(category, eligibility, preferences).map(program => ({
        id: program.id,
        category: program.category,
        title: program.title,
        summary: program.summary,
        location: program.location,
        cost: program.cost,
        warning: program.residencyWarning,
        sample: !program.resourceUrl,
        href: `/programs/${program.id}`,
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
      // This opaque local bookmark namespace is not an access token. No raw
      // account UUID, email, registration metadata, or profile inputs leave here.
      bookmarkScope = `connected:${createHash("sha256").update(`connectphl-bookmarks:${data.user.id}`).digest("hex")}`;
    }
    // The caller's request client invokes the existing eligibility/RLS boundary;
    // never use a service client or trust local storage for student eligibility.
    const programs = await browsePrograms(client);
    return { signedIn, bookmarkScope, listings: [...programs.map(connectedListing), ...publicResources(programs)] };
  } catch {
    return {
      signedIn,
      bookmarkScope,
      listings: publicResources(),
      notice: "Program listings are temporarily unavailable. You can still explore public study resources or try again shortly.",
    };
  }
}
