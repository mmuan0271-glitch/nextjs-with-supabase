import "server-only";
import { cookies } from "next/headers";
import { DEMO_PERSONAS, DEMO_PROFILE_COOKIE } from "./demo-personas";
import { DEMO_AGREEMENT_VERSION } from "./demo-agreement";
export type { DemoPersona } from "./demo-personas";

// This cookie selects public fixture data only. It has no authentication or
// authorization authority over real users, Supabase rows, or production roles.
export async function getDemoProfile() {
  const value = (await cookies()).get(DEMO_PROFILE_COOKIE)?.value;
  return DEMO_PERSONAS.find(p => value === `${DEMO_AGREEMENT_VERSION}:${p.id}`);
}
export async function getDemoEligibilityProfile() {
  const p = await getDemoProfile();
  return p ? { age: p.age, grade_level: p.grade_level, zip_code: p.zip_code } : undefined;
}
