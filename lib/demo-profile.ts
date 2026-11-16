import "server-only";
import { cookies } from "next/headers";
import { DEMO_PERSONAS, DEMO_PROFILE_COOKIE,DEMO_PREFERENCES_COOKIE } from "./demo-personas";
import {validateMatchingPreferences} from "./matching";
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
  let gpa:number|null=null;
  const raw=(await cookies()).get(DEMO_PREFERENCES_COOKIE)?.value;
  if(p&&raw&&raw.length<1500)try{const saved=JSON.parse(raw);if(saved.actor===p.id)gpa=validateMatchingPreferences(saved.preferences).gpa;}catch{}
  return p ? { age: p.age, grade_level: p.grade_level, zip_code: p.zip_code,gpa } : undefined;
}
