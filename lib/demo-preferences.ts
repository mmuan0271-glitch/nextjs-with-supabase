import "server-only";
import {cookies} from "next/headers";
import {getDemoProfile} from "./demo-profile";
import {EMPTY_PREFERENCES,validateMatchingPreferences} from "./matching";
import {DEMO_PREFERENCES_COOKIE} from "./demo-personas";
export {DEMO_PREFERENCES_COOKIE} from "./demo-personas";
export async function getDemoPreferences(){
  const actor=await getDemoProfile(),raw=(await cookies()).get(DEMO_PREFERENCES_COOKIE)?.value;
  if(actor&&raw&&raw.length<1500)try{const saved=JSON.parse(raw);if(saved.actor===actor.id)return validateMatchingPreferences(saved.preferences);}catch{}
  return EMPTY_PREFERENCES;
}
