import { createBrowserClient } from "@supabase/ssr";
import { requireSupabaseConfig } from "./config";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";

export function createClient() {
  if (IS_MAIN_APP_TERMS_DEMO) throw new Error("Real account access is disabled in this preview copy.");
  const { url, key } = requireSupabaseConfig();
  return createBrowserClient(url, key);
}
